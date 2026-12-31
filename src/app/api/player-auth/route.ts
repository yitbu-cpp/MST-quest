import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { analyzeMSTSelection, generateLevelGraph } from "@/lib/mst";

export const runtime = "nodejs";

const COOKIE = "mst_player_session";
const maxAge = 60 * 60 * 24 * 30;

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase server configuration is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function response(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export async function GET(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  if (!token) return response({ player: null });
  const client = db();
  const { data, error } = await client.rpc("mst_get_player_session", { p_token: token });
  if (error) return response({ error: "Could not verify player session." }, 500);
  if (!data) return response({ player: null, progress: null });
  const { data: progress, error: progressError } = await client.rpc("mst_get_player_progress", { p_token: token });
  if (progressError) return response({ error: "Could not load your progress." }, 500);
  return response({ player: data, progress });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body?.action;
    if (action === "leaderboard") {
      const token = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
      if (!token) return response({ error: "Please log in again." }, 401);
      const { data, error } = await db().rpc("mst_get_leaderboard", { p_token: token });
      if (error) return response({ error: "Could not load the leaderboard." }, error.code === "28000" ? 401 : 500);
      return response(data);
    }
    if (action === "complete-level") {
      const token = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
      if (!token) return response({ error: "Please log in again." }, 401);
      const level = Number(body?.level);
      const selectedEdgeIds = body?.selectedEdgeIds;
      const hintUsed = body?.hintUsed === true;
      if (!Number.isInteger(level) || !Array.isArray(selectedEdgeIds) || !selectedEdgeIds.every((id: unknown) => typeof id === "string")) {
        return response({ error: "Invalid level result." }, 400);
      }
      const graph = generateLevelGraph(level);
      const analysis = analyzeMSTSelection(graph.nodes, graph.edges, selectedEdgeIds);
      if (analysis.status !== "correct") return response({ error: "That selection is not a valid minimum spanning tree." }, 400);
      const earnedScore = hintUsed ? 90 : 100;
      const { data, error } = await db().rpc("mst_complete_level", { p_token: token, p_level: level, p_score: earnedScore });
      if (error) return response({ error: error.message }, error.code === "28000" ? 401 : 400);
      return response({ progress: data });
    }
    if (action === "logout") {
      const token = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
      if (token) await db().rpc("mst_logout_player", { p_token: token });
      const res = response({ ok: true });
      res.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
      return res;
    }
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (action !== "register" && action !== "login") return response({ error: "Unknown action." }, 400);
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) return response({ error: "Choose a username with 3–16 letters, numbers, or underscores." }, 400);
    if (password.length < 8 || password.length > 128) return response({ error: "Password must be between 8 and 128 characters." }, 400);
    const { data, error } = await db().rpc(action === "register" ? "mst_register_player" : "mst_login_player", { p_username: username, p_password: password });
    if (error) {
      const message = error.code === "23505" ? "That username is already taken. Try another one." : error.message;
      return response({ error: message }, error.code === "23505" ? 409 : 400);
    }
    const { data: progress, error: progressError } = await db().rpc("mst_get_player_progress", { p_token: data.token });
    if (progressError) return response({ error: "Your account was created, but progress could not be loaded. Please log in again." }, 500);
    const res = response({ player: data.player, progress });
    res.cookies.set(COOKIE, data.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge });
    return res;
  } catch (error) {
    console.error("[MST Quest auth] Request failed:", error);
    const message = error instanceof Error ? error.message : "Unknown server error.";
    return response({
      error: process.env.NODE_ENV === "development"
        ? `Authentication setup error: ${message}`
        : "Something went wrong. Please try again.",
    }, 500);
  }
}
