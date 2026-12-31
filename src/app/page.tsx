"use client";

import { useMemo, useState } from "react";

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

const targetEdges = ["AC", "BC", "BD", "DE", "EF"];
const targetWeight = 15;

function inspectSelection(selected: string[]) {
  const parent: Record<string, string> = Object.fromEntries(nodes.map((n) => [n.id, n.id]));
  const find = (value: string): string => {
    if (parent[value] !== value) parent[value] = find(parent[value]);
    return parent[value];
  };
  let cycle = false;
  let total = 0;
  for (const id of selected) {
    const edge = edges.find((item) => item.id === id)!;
    const rootA = find(edge.a);
    const rootB = find(edge.b);
    if (rootA === rootB) cycle = true;
    else parent[rootA] = rootB;
    total += edge.weight;
  }
  const connected = new Set(nodes.map((node) => find(node.id))).size === 1;
  return { cycle, connected, total };
}

export default function Home() {
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const result = useMemo(() => inspectSelection(selected), [selected]);

  function toggleEdge(id: string) {
    if (completed) return;
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
    setMessage("");
  }

  function submitAnswer() {
    if (selected.length !== nodes.length - 1) {
      setMessage(`A spanning tree needs exactly ${nodes.length - 1} edges. You have selected ${selected.length}.`);
      return;
    }
    if (result.cycle) {
      setMessage("There's a cycle in your selection. A tree must be cycle-free. Try swapping an edge.");
      return;
    }
    if (!result.connected) {
      setMessage("Your graph is not fully connected yet. Every vertex must be reachable.");
      return;
    }
    if (result.total !== targetWeight) {
      setMessage(`Your tree is valid, but its total weight is ${result.total}. Can you find a lighter spanning tree?`);
      return;
    }
    setCompleted(true);
    setMessage("Perfect! You found the Minimum Spanning Tree. All 6 vertices are connected with no cycles, and the total weight is minimum.");
  }

  function resetChallenge() {
    setSelected([]);
    setMessage("");
    setHintUsed(false);
    setCompleted(false);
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
            <button className="rounded-lg bg-[#7546d8] px-4 py-2 text-white hover:bg-[#5930b5]">Sign in</button>
          </nav>
        </div>
      </header>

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
              <p className="text-sm font-bold">Selected: {selected.length}/{nodes.length - 1} edges <span className="ml-2 text-[#6842bd]">Weight: {result.total}</span></p>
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
                  <p className="mt-1 text-xl font-black">{result.total}</p>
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
