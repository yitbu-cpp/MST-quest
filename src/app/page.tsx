"use client";

import { useEffect, useMemo, useState } from "react";
import { analyzeMSTSelection } from "@/lib/mst";
import { getSupabaseBrowserClient } from "@/lib/supabase";

const nodes = [
  { id: "A", x: 70, y: 105 },
  { id: "B", x: 250, y: 45 },
  { id: "C", x: 430, y: 115 },
  { id: "D", x: 145, y: 300 },
  { id: "E", x: 350, y: 300 },
  { id: "F", x: 515, y: 245 },
];

const edges = [
  { id: "AC", a: "A", b: "C", weight: 3 },
  { id: "BC", a: "B", b: "C", weight: 2 },
  { id: "AB", a: "A", b: "B", weight: 4 },
  { id: "BD", a: "B", b: "D", weight: 5 },
  { id: "CD", a: "C", b: "D", weight: 6 },
  { id: "CE", a: "C", b: "E", weight: 7 },
  { id: "DE", a: "D", b: "E", weight: 1 },
  { id: "DF", a: "D", b: "F", weight: 8 },
  { id: "EF", a: "E", b: "F", weight: 4 },
  { id: "BE", a: "B", b: "E", weight: 9 },
];


export default function Home() {
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [username, setUsername] = useState("");
  const [usernameDraft, setUsernameDraft] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [profileReady, setProfileReady] = useState(false);
  const [setupError, setSetupError] = useState("");
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authMode, setAuthMode] = useState<"create" | "login">("create");
  const [passwordDraft, setPasswordDraft] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showSecureAccount, setShowSecureAccount] = useState(false);
  const [showAnonymousLogoutWarning, setShowAnonymousLogoutWarning] = useState(false);
  const result = useMemo(() => analyzeMSTSelection(nodes, edges, selected), [selected]);

  useEffect(() => {
    let active = true;
    async function loadPlayer() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (sessionData.session) {
          if (active) setIsAnonymous(Boolean(sessionData.session.user.is_anonymous));
          const { data: player, error } = await supabase
            .from("players")
            .select("username")
            .eq("id", sessionData.session.user.id)
            .maybeSingle();
          if (error) throw error;
          if (active && player) setUsername(player.username);
        }
      } catch (error) {
        if (active) setSetupError(error instanceof Error ? error.message : "Could not load your player profile.");
      } finally {
        if (active) setProfileReady(true);
      }
    }
    loadPlayer();
    return () => { active = false; };
  }, []);

  // Supabase password auth requires an email-shaped identity. This is an
  // internal alias only; players never enter or receive email at this address.
  // Do not use the reserved .invalid TLD: Supabase rejects it during validation.
  function usernameEmail(value: string) {
    const normalized = value.trim().toLowerCase();
    return `${normalized}@players.mstquest.com`;
  }

  async function createAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = usernameDraft.trim();
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(cleaned)) {
      setUsernameError("Choose 3–16 characters using letters, numbers, or underscores.");
      return;
    }
    if (passwordDraft.length < 8) {
      setUsernameError("Your password must be at least 8 characters.");
      return;
    }
    if (passwordDraft !== confirmPassword) {
      setUsernameError("Those passwords don't match.");
      return;
    }

    try {
      setAuthBusy(true);
      setUsernameError("");
      setAuthNotice("");
      const supabase = getSupabaseBrowserClient();
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      let session = sessionData.session;
      if (!session) {
        const signIn = await supabase.auth.signInAnonymously();
        if (signIn.error) throw signIn.error;
        session = signIn.data.session;
      }
      if (!session) throw new Error("Could not start your player session. Please try again.");

      const { error: profileError } = await supabase.from("players").insert({
        id: session.user.id,
        username: cleaned,
      });
      if (profileError?.code === "23505") {
        setUsernameError("That username is already taken. Try another one.");
        return;
      }
      if (profileError) throw profileError;

      const { error: emailError } = await supabase.auth.updateUser({ email: usernameEmail(cleaned) });
      if (emailError) throw emailError;
      const { error: passwordError } = await supabase.auth.updateUser({ password: passwordDraft });
      if (passwordError) throw passwordError;
      await supabase.auth.refreshSession();

      setIsAnonymous(false);
      setUsername(cleaned);
      setPasswordDraft("");
      setConfirmPassword("");
    } catch (error) {
      setUsernameError(error instanceof Error ? error.message : "Could not create your account. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function loginAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = usernameDraft.trim();
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(cleaned) || !passwordDraft) {
      setUsernameError("Enter your username and password.");
      return;
    }
    try {
      setAuthBusy(true);
      setUsernameError("");
      const supabase = getSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: usernameEmail(cleaned),
        password: passwordDraft,
      });
      if (signInError) throw new Error("Username or password is incorrect.");
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) throw new Error("Login succeeded, but no session was created.");
      const { data: player, error } = await supabase
        .from("players")
        .select("username")
        .eq("id", sessionData.session.user.id)
        .maybeSingle();
      if (error) throw error;
      if (!player) throw new Error("This account has no player profile. Please contact support.");
      setIsAnonymous(false);
      setUsername(player.username);
      setPasswordDraft("");
    } catch (error) {
      setUsernameError(error instanceof Error ? error.message : "Could not log in. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function secureCurrentAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordDraft.length < 8) {
      setAuthNotice("Choose a password with at least 8 characters.");
      return;
    }
    if (passwordDraft !== confirmPassword) {
      setAuthNotice("Those passwords don't match.");
      return;
    }
    try {
      setAuthBusy(true);
      setAuthNotice("");
      const supabase = getSupabaseBrowserClient();
      const { error: emailError } = await supabase.auth.updateUser({ email: usernameEmail(username) });
      if (emailError) throw emailError;
      const { error: passwordError } = await supabase.auth.updateUser({ password: passwordDraft });
      if (passwordError) throw passwordError;
      await supabase.auth.refreshSession();
      setIsAnonymous(false);
      setShowSecureAccount(false);
      setPasswordDraft("");
      setConfirmPassword("");
      setAuthNotice("Your account now has a password. You can log in from another device.");
    } catch (error) {
      setAuthNotice(error instanceof Error ? error.message : "Could not secure this account. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function logoutPlayer(forceAnonymousLogout = false) {
    if (isAnonymous && !forceAnonymousLogout) {
      setShowAnonymousLogoutWarning(true);
      setShowSecureAccount(false);
      return;
    }

    try {
      setLoggingOut(true);
      setMessage("");
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;

      setUsername("");
      setUsernameDraft("");
      setSelected([]);
      setHintUsed(false);
      setCompleted(false);
      setMessage("");
      setShowJoinForm(false);
      setIsAnonymous(false);
      setShowAnonymousLogoutWarning(false);
      setShowSecureAccount(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  function toggleEdge(id: string) {
    if (completed) return;
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
    setMessage("");
  }

  function submitAnswer() {
    const feedback = {
      too_few: `A spanning tree needs exactly ${nodes.length - 1} edges. You have selected ${selected.length}. Add ${nodes.length - 1 - selected.length} more.`,
      too_many: `A spanning tree needs exactly ${nodes.length - 1} edges. You have selected ${selected.length}. Remove an edge.`,
      cycle: `Your selection creates a cycle through edge(s) ${result.cycleEdgeIds.join(", ")}. Remove one of those edges and try another connection.`,
      disconnected: `Your selection is not connected yet. These groups are still separate: ${result.disconnectedGroups.map((group) => group.join("–")).join(" and ")}.`,
      not_minimum: `This is a valid spanning tree, but its weight is ${result.totalWeight}. The minimum possible weight is ${result.minimumWeight}. Can you replace a heavier edge?`,
      correct: "",
    } satisfies Record<typeof result.status, string>;

    if (result.status !== "correct") {
      setMessage(feedback[result.status]);
      return;
    }

    setCompleted(true);
    setMessage(`Perfect! You found an MST. Every vertex is connected, there are no cycles, and the minimum total weight is ${result.minimumWeight}.`);
  }

  function resetChallenge() {
    setSelected([]);
    setMessage("");
    setHintUsed(false);
    setCompleted(false);
  }

  if (!profileReady) {
    return <main className="grid min-h-screen place-items-center bg-[#faf9fd] text-[#7546d8]"><p className="font-bold">Getting your game ready…</p></main>;
  }

  if (!username && !showJoinForm) {
    return (
      <main className="min-h-screen overflow-hidden bg-white text-[#241b35]">
        <header className="relative z-10 border-b border-[#eee8f8] bg-white/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <a href="/" className="flex items-center gap-3 text-lg font-black tracking-tight">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#7546d8] text-white">M</span>
              MST <span className="-ml-2 text-[#7546d8]">Quest</span>
            </a>
            <button onClick={() => setShowJoinForm(true)} className="rounded-xl bg-[#7546d8] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#5930b5]">Start playing <span aria-hidden="true">→</span></button>
          </div>
        </header>

        <section className="relative isolate overflow-hidden bg-[#faf9fd]">
          <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-[#eee6ff] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#f1eaff] blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e5daf9] bg-white px-3 py-1.5 text-xs font-extrabold text-[#7546d8]"><span className="h-2 w-2 rounded-full bg-[#7546d8]" /> THE GRAPH CHALLENGE GAME</span>
              <h1 className="mt-6 max-w-2xl text-5xl font-black leading-[1.06] tracking-tight sm:text-6xl">Think in graphs.<br /><span className="text-[#7546d8]">Find the best tree.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-[#766d86] sm:text-lg">Build your Minimum Spanning Tree skills one challenge at a time. Choose edges, avoid cycles, minimize the weight, and level up as the graphs get tougher.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button onClick={() => setShowJoinForm(true)} className="rounded-xl bg-[#7546d8] px-7 py-4 font-extrabold text-white shadow-lg shadow-[#7546d82b] transition hover:-translate-y-0.5 hover:bg-[#5930b5]">Play MST Quest <span aria-hidden="true">→</span></button>
                <a href="#how-it-works" className="rounded-xl border border-[#e2d9ef] bg-white px-6 py-4 font-bold text-[#6842bd] transition hover:bg-[#f7f3ff]">How it works</a>
              </div>
              <p className="mt-5 text-xs font-medium text-[#9a91a8]">Free to play · No email or password · Just pick a player name</p>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-4 rounded-[2rem] bg-[#eee7fb] blur-xl" />
              <div className="relative rounded-[1.7rem] border border-[#e8e0f5] bg-white p-4 shadow-2xl shadow-[#4b2a8512] sm:p-6">
                <div className="flex items-center justify-between border-b border-[#f0ebf7] pb-4">
                  <div><p className="text-xs font-black uppercase tracking-widest text-[#805bd0]">Sample round</p><h2 className="mt-1 text-lg font-black">Build your MST</h2></div>
                  <span className="rounded-lg bg-[#f3efff] px-3 py-1.5 text-xs font-extrabold text-[#6842bd]">LEVEL 01</span>
                </div>
                <svg viewBox="0 0 520 330" className="mt-3 h-auto w-full" role="img" aria-label="Preview of a weighted graph challenge">
                  <g stroke="#d8d1e4" strokeWidth="3" strokeLinecap="round">
                    <line x1="65" y1="90" x2="250" y2="42"/><line x1="250" y1="42" x2="440" y2="100"/><line x1="65" y1="90" x2="165" y2="270"/><line x1="250" y1="42" x2="165" y2="270"/><line x1="250" y1="42" x2="350" y2="260"/><line x1="440" y1="100" x2="350" y2="260"/><line x1="165" y1="270" x2="350" y2="260"/><line x1="440" y1="100" x2="485" y2="245"/>
                  </g>
                  <g stroke="#7546d8" strokeWidth="5" strokeLinecap="round"><line x1="65" y1="90" x2="250" y2="42"/><line x1="250" y1="42" x2="440" y2="100"/><line x1="250" y1="42" x2="165" y2="270"/><line x1="165" y1="270" x2="350" y2="260"/></g>
                  {[[65,90,"A"],[250,42,"B"],[440,100,"C"],[165,270,"D"],[350,260,"E"],[485,245,"F"]].map(([x,y,label]) => <g key={String(label)}><circle cx={Number(x)} cy={Number(y)} r="20" fill="#7546d8" stroke="white" strokeWidth="4"/><text x={Number(x)} y={Number(y)+5} textAnchor="middle" fontSize="14" fontWeight="800" fill="white">{label}</text></g>)}
                  {[[155,54,"4"],[345,60,"2"],[115,180,"3"],[205,155,"5"],[300,150,"7"],[395,180,"4"],[255,265,"1"]].map(([x,y,w]) => <g key={String(x)+String(y)}><rect x={Number(x)-14} y={Number(y)-12} width="28" height="24" rx="7" fill="white" stroke="#e5def0"/><text x={Number(x)} y={Number(y)+4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#594d6e">{w}</text></g>)}
                </svg>
                <div className="flex items-center justify-between rounded-xl bg-[#faf8ff] px-4 py-3"><span className="text-xs font-bold text-[#766d86]">Choose the edges. Find the minimum.</span><span className="text-xs font-black text-[#7546d8]">YOUR TURN →</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[0.2em] text-[#805bd0]">Simple rules. Real thinking.</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Learn by playing, not memorizing.</h2><p className="mt-4 leading-7 text-[#766d86]">Every round gives you a graph and one goal: connect every vertex with the smallest possible total edge weight.</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-[#e8e0f5] bg-white p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f3efff] text-xl font-black text-[#7546d8]">01</span><h3 className="mt-5 text-lg font-extrabold">Pick your edges</h3><p className="mt-2 text-sm leading-7 text-[#766d86]">Click the connections you think belong in the minimum spanning tree.</p></article>
            <article className="rounded-2xl border border-[#e8e0f5] bg-white p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f3efff] text-xl font-black text-[#7546d8]">02</span><h3 className="mt-5 text-lg font-extrabold">Test your thinking</h3><p className="mt-2 text-sm leading-7 text-[#766d86]">Submit your answer and learn whether your graph is connected, cycle-free, and minimal.</p></article>
            <article className="rounded-2xl border border-[#e8e0f5] bg-white p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f3efff] text-xl font-black text-[#7546d8]">03</span><h3 className="mt-5 text-lg font-extrabold">Keep leveling up</h3><p className="mt-2 text-sm leading-7 text-[#766d86]">Build confidence with graph challenges that grow more demanding as you progress.</p></article>
          </div>
          <div className="mt-12 rounded-3xl bg-[#241b35] px-6 py-10 text-center text-white sm:px-10"><p className="text-xs font-black uppercase tracking-[0.2em] text-[#c9b4ff]">Ready when you are</p><h2 className="mt-3 text-3xl font-black">Your next graph is waiting.</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#d4cde0]">Choose a player name and jump straight into the challenge.</p><button onClick={() => setShowJoinForm(true)} className="mt-6 rounded-xl bg-white px-7 py-3.5 font-extrabold text-[#6842bd] transition hover:-translate-y-0.5 hover:bg-[#f3efff]">Let’s play <span aria-hidden="true">→</span></button></div>
        </section>
        <footer className="border-t border-[#eee8f8]"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-[#766d86] sm:flex-row sm:items-center sm:justify-between"><p><span className="font-bold text-[#241b35]">MST Quest</span> · Made by Bob</p><div className="flex gap-5"><a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp" target="_blank" rel="noreferrer">GitHub</a><a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp/MST-quest" target="_blank" rel="noreferrer">Repository</a><span className="text-[#a59cad]">Telegram link coming soon</span></div></div></footer>
      </main>
    );
  }

  if (!username) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#faf9fd] px-5 py-12 text-[#241b35]">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#eee6ff] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#f1eaff] blur-3xl" />
        <section className="relative w-full max-w-xl rounded-[2rem] border border-[#e8e0f5] bg-white p-7 text-center shadow-xl shadow-[#4b2a8510] sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#7546d8] text-3xl font-black text-white shadow-lg shadow-[#7546d833]">B</div>
          <p className="mt-7 text-xs font-black uppercase tracking-[0.24em] text-[#805bd0]">A little world of big brain challenges</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Welcome to<br /><span className="text-[#7546d8]">Bob’s World!</span></h1>
          <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#766d86]">Ready to become an MST master? Pick a username, jump into graph challenges, and earn your place on the leaderboard.</p>
          <div className="mx-auto mt-8 grid max-w-sm grid-cols-2 rounded-xl bg-[#f4f0fb] p-1">
            <button type="button" onClick={() => { setAuthMode("create"); setUsernameError(""); }} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${authMode === "create" ? "bg-white text-[#6842bd] shadow-sm" : "text-[#8a8099]"}`}>Create account</button>
            <button type="button" onClick={() => { setAuthMode("login"); setUsernameError(""); }} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${authMode === "login" ? "bg-white text-[#6842bd] shadow-sm" : "text-[#8a8099]"}`}>Log in</button>
          </div>
          <form onSubmit={authMode === "create" ? createAccount : loginAccount} className="mx-auto mt-5 max-w-sm text-left">
            <label htmlFor="player-name" className="mb-2 block text-sm font-bold text-[#392d4e]">Username</label>
            <input id="player-name" autoComplete="username" maxLength={16} value={usernameDraft} onChange={(event) => { setUsernameDraft(event.target.value); setUsernameError(""); }} placeholder="e.g. GraphNinja" className="w-full rounded-xl border border-[#ded3f1] bg-[#fdfcff] px-4 py-3.5 text-base font-semibold outline-none transition placeholder:font-normal placeholder:text-[#aaa1b7] focus:border-[#7546d8] focus:ring-4 focus:ring-[#7546d81a]" />
            <p className="mt-2 text-xs text-[#958ba3]">3–16 characters · letters, numbers, and underscores</p>
            <label htmlFor="player-password" className="mb-2 mt-5 block text-sm font-bold text-[#392d4e]">Password</label>
            <input id="player-password" type="password" autoComplete={authMode === "create" ? "new-password" : "current-password"} value={passwordDraft} onChange={(event) => { setPasswordDraft(event.target.value); setUsernameError(""); }} placeholder="At least 8 characters" className="w-full rounded-xl border border-[#ded3f1] bg-[#fdfcff] px-4 py-3.5 text-base outline-none transition placeholder:text-[#aaa1b7] focus:border-[#7546d8] focus:ring-4 focus:ring-[#7546d81a]" />
            {authMode === "create" && <>
              <label htmlFor="confirm-password" className="mb-2 mt-5 block text-sm font-bold text-[#392d4e]">Confirm password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setUsernameError(""); }} placeholder="Enter your password again" className="w-full rounded-xl border border-[#ded3f1] bg-[#fdfcff] px-4 py-3.5 text-base outline-none transition placeholder:text-[#aaa1b7] focus:border-[#7546d8] focus:ring-4 focus:ring-[#7546d81a]" />
            </>}
            {usernameError && <p role="alert" className="mt-3 text-sm font-semibold text-[#b42318]">{usernameError}</p>}
            <button type="submit" disabled={authBusy} className="mt-5 w-full rounded-xl bg-[#7546d8] px-5 py-3.5 font-extrabold text-white shadow-md shadow-[#7546d82b] transition hover:-translate-y-0.5 hover:bg-[#5930b5] disabled:cursor-wait disabled:opacity-60">{authBusy ? "Please wait…" : authMode === "create" ? "Create account & play →" : "Log in →"}</button>
          </form>
          <p className="mt-6 text-xs text-[#a198ad]">No real email required. Your username and password let you return on another device.</p>
          {setupError && <p role="alert" className="mt-4 text-xs leading-5 text-[#b42318]">{setupError} Check the Supabase setup guide.</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9fd] text-[#241b35]">
      <header className="border-b border-[#eee8f8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="/" className="flex items-center gap-3 text-lg font-black tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#7546d8] text-white">M</span>
            MST <span className="-ml-2 text-[#7546d8]">Quest</span>
          </a>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <a href="#play" className="rounded-lg bg-[#f3efff] px-4 py-2 text-[#6842bd]">Play</a>
            <a href="#how-to-play" className="hidden rounded-lg px-4 py-2 text-[#766d86] hover:bg-[#f7f4ff] sm:block">How to play</a>
            <a href="#about" className="rounded-lg px-3 py-2 text-[#766d86] hover:bg-[#f7f4ff]">About</a>
            <span className="rounded-lg bg-[#f3efff] px-3 py-2 font-bold text-[#6842bd]">{username}</span>
            {isAnonymous && <button type="button" onClick={() => { setShowSecureAccount((value) => !value); setAuthNotice(""); }} className="rounded-lg border border-[#e6def8] px-3 py-2 text-[#6842bd] hover:bg-[#faf8ff]">Add password</button>}
            <button
              type="button"
              onClick={logoutPlayer}
              disabled={loggingOut}
              className="rounded-lg border border-[#e6def8] px-3 py-2 text-[#6842bd] transition hover:bg-[#faf8ff] disabled:cursor-wait disabled:opacity-60"
            >
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </nav>
        </div>
      </header>

      {showAnonymousLogoutWarning && isAnonymous && (
        <section role="alert" className="mx-auto mt-5 max-w-7xl px-5">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
            <h2 className="font-extrabold">This is a temporary player account</h2>
            <p className="mt-1 text-sm">If you log out now, Supabase cannot restore this anonymous account on another visit or device. Add a password first to keep access to your progress.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => { setShowAnonymousLogoutWarning(false); setShowSecureAccount(true); }} className="rounded-xl bg-[#7546d8] px-4 py-2.5 text-sm font-bold text-white">Add password instead</button>
              <button type="button" disabled={loggingOut} onClick={() => logoutPlayer(true)} className="rounded-xl border border-amber-400 px-4 py-2.5 text-sm font-bold text-amber-950 disabled:opacity-60">{loggingOut ? "Logging out…" : "Log out anyway"}</button>
              <button type="button" onClick={() => setShowAnonymousLogoutWarning(false)} className="rounded-xl px-4 py-2.5 text-sm font-bold text-amber-950">Cancel</button>
            </div>
          </div>
        </section>
      )}

      {showSecureAccount && isAnonymous && (
        <section className="mx-auto mt-5 max-w-7xl px-5">
          <form onSubmit={secureCurrentAccount} className="rounded-2xl border border-[#e8e0f5] bg-white p-5 shadow-sm">
            <h2 className="font-extrabold">Protect your player account</h2>
            <p className="mt-1 text-sm text-[#766d86]">Add a password now so you can log back in if you change devices or log out.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input aria-label="New password" type="password" autoComplete="new-password" value={passwordDraft} onChange={(event) => setPasswordDraft(event.target.value)} placeholder="New password (8+ characters)" className="rounded-xl border border-[#ded3f1] px-4 py-3 outline-none focus:border-[#7546d8]" />
              <input aria-label="Confirm new password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm password" className="rounded-xl border border-[#ded3f1] px-4 py-3 outline-none focus:border-[#7546d8]" />
            </div>
            {authNotice && <p role="status" className="mt-3 text-sm text-[#6842bd]">{authNotice}</p>}
            <div className="mt-4 flex gap-2">
              <button type="submit" disabled={authBusy} className="rounded-xl bg-[#7546d8] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">{authBusy ? "Saving…" : "Save password"}</button>
              <button type="button" onClick={() => setShowSecureAccount(false)} className="rounded-xl border border-[#e6def8] px-5 py-2.5 text-sm font-bold text-[#6842bd]">Cancel</button>
            </div>
          </form>
        </section>
      )}

      <section id="play" className="mx-auto max-w-7xl px-5 pb-14 pt-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#805bd0]">Your next challenge</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Find the Minimum Spanning Tree</h1>
            <p className="mt-2 text-sm text-[#766d86]">Choose the edges that connect every vertex with the lowest possible total weight.</p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl border border-[#e8e0f5] bg-white px-4 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a91a8]">Level</p>
              <p className="text-lg font-black text-[#6842bd]">01</p>
            </div>
            <div className="rounded-xl border border-[#e8e0f5] bg-white px-4 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a91a8]">Your score</p>
              <p className="text-lg font-black text-[#6842bd]">{completed ? (hintUsed ? "90" : "100") : "—"}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
          <section className="overflow-hidden rounded-2xl border border-[#e8e0f5] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ebf7] px-5 py-4">
              <div>
                <h2 className="font-extrabold">Graph challenge</h2>
                <p className="mt-0.5 text-xs text-[#8b8298]">Select or deselect an edge by clicking it.</p>
              </div>
              <span className="rounded-lg bg-[#f3efff] px-3 py-1.5 text-xs font-bold text-[#6842bd]">6 vertices · 10 edges</span>
            </div>

            <div className="bg-[#fdfcff] p-3 sm:p-6">
              <svg viewBox="0 0 590 370" className="h-auto w-full" role="img" aria-label="Interactive weighted graph with six vertices and ten edges">
                {edges.map((edge) => {
                  const from = nodes.find((node) => node.id === edge.a)!;
                  const to = nodes.find((node) => node.id === edge.b)!;
                  const isSelected = selected.includes(edge.id);
                  const mx = (from.x + to.x) / 2;
                  const my = (from.y + to.y) / 2;
                  return (
                    <g key={edge.id} onClick={() => toggleEdge(edge.id)} className={completed ? "cursor-default" : "cursor-pointer"}>
                      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="transparent" strokeWidth="22" />
                      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={isSelected ? "#7546d8" : "#d8d1e4"} strokeWidth={isSelected ? 5 : 3} strokeLinecap="round" />
                      <rect x={mx - 17} y={my - 14} width="34" height="28" rx="9" fill={isSelected ? "#7546d8" : "white"} stroke={isSelected ? "#7546d8" : "#e5def0"} strokeWidth="1.5" />
                      <text x={mx} y={my + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={isSelected ? "white" : "#594d6e"}>{edge.weight}</text>
                    </g>
                  );
                })}
                {nodes.map((node) => (
                  <g key={node.id}>
                    <circle cx={node.x} cy={node.y} r="23" fill="#7546d8" stroke="white" strokeWidth="5" />
                    <text x={node.x} y={node.y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="white">{node.id}</text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ebf7] px-5 py-4">
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#766d86]">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#7546d8]" /> Selected edge</span>
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#d8d1e4]" /> Available edge</span>
              </div>
              <p className="text-sm font-bold">Selected: {selected.length}/{nodes.length - 1} edges <span className="ml-2 text-[#6842bd]">Weight: {result.totalWeight}</span></p>
            </div>
          </section>

          <aside className="flex flex-col gap-4">
            <section className="rounded-2xl border border-[#e8e0f5] bg-white p-5 shadow-sm">
              <h2 className="font-extrabold">Your move</h2>
              <p className="mt-2 text-sm leading-6 text-[#766d86]">Build a tree that connects all six vertices. Use exactly five edges, avoid cycles, and make the total weight as small as possible.</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#faf8ff] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#9a91a8]">Edges picked</p>
                  <p className="mt-1 text-xl font-black">{selected.length}<span className="text-sm text-[#9a91a8]"> / 5</span></p>
                </div>
                <div className="rounded-xl bg-[#faf8ff] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#9a91a8]">Total weight</p>
                  <p className="mt-1 text-xl font-black">{result.totalWeight}</p>
                </div>
              </div>
              <button onClick={submitAnswer} disabled={completed} className="mt-5 w-full rounded-xl bg-[#7546d8] px-4 py-3 font-bold text-white shadow-sm transition hover:bg-[#5930b5] disabled:cursor-not-allowed disabled:opacity-60">{completed ? "Challenge completed ✓" : "Submit answer"}</button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button onClick={resetChallenge} className="rounded-xl border border-[#e6def8] px-3 py-2.5 text-sm font-bold text-[#6842bd] hover:bg-[#faf8ff]">Reset</button>
                <button onClick={() => { setHintUsed(true); setMessage("Hint: Start with the lightest edges, but remember that choosing an edge that closes a cycle cannot help build a tree."); }} className="rounded-xl border border-[#e6def8] px-3 py-2.5 text-sm font-bold text-[#6842bd] hover:bg-[#faf8ff]">Hint</button>
              </div>
              {message && <div aria-live="polite" className={`mt-4 rounded-xl p-3 text-sm leading-6 ${completed ? "bg-[#eefaf2] text-[#236b3c]" : "bg-[#f7f3ff] text-[#5b438a]"}`}>{message}</div>}
              {completed && <button onClick={resetChallenge} className="mt-3 w-full rounded-xl bg-[#241b35] px-4 py-3 font-bold text-white hover:bg-black">Play again</button>}
            </section>

            <section id="how-to-play" className="rounded-2xl border border-[#e8e0f5] bg-white p-5">
              <h3 className="font-extrabold">Quick reminder</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-[#766d86]">
                <li>• Connect every vertex.</li>
                <li>• Never create a cycle.</li>
                <li>• A tree with 6 vertices has 5 edges.</li>
                <li>• Minimize the total edge weight.</li>
              </ul>
            </section>
          </aside>
        </div>
      </section>

      <section className="border-y border-[#eee8f8] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-3">
          <div><p className="text-sm font-black text-[#7546d8]">PLAY</p><h3 className="mt-2 font-extrabold">Solve the challenge</h3><p className="mt-1 text-sm leading-6 text-[#766d86]">Make the decisions yourself. Every edge you choose changes your tree.</p></div>
          <div><p className="text-sm font-black text-[#7546d8]">LEARN</p><h3 className="mt-2 font-extrabold">Understand your result</h3><p className="mt-1 text-sm leading-6 text-[#766d86]">Get useful feedback about connectivity, cycles, and optimal weight.</p></div>
          <div><p className="text-sm font-black text-[#7546d8]">LEVEL UP</p><h3 className="mt-2 font-extrabold">Take on harder graphs</h3><p className="mt-1 text-sm leading-6 text-[#766d86]">Build real MST intuition through increasingly challenging rounds.</p></div>
        </div>
      </section>

      <footer id="about" className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-[#766d86] sm:flex-row sm:items-center sm:justify-between">
        <p><span className="font-bold text-[#241b35]">MST Quest</span> · Made by Bob</p>
        <div className="flex gap-5">
          <a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp" target="_blank" rel="noreferrer">GitHub</a>
          <a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp/MST-quest" target="_blank" rel="noreferrer">Repository</a>
          <span className="text-[#a59cad]">Telegram link coming soon</span>
        </div>
      </footer>
    </main>
  );
}
