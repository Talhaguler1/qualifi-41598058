import { z } from "zod";
import { containsPersonalData } from "./demo-interactions.server";
import { EMPTY_NAME, MIS203_STATE_PAGE_ID, STATE_KEYS, TASK_STATUSES, TEAM_NAME_MAX } from "./mis203-content";

/**
 * Shared, open board state for /projeler/mis203-futbol: task statuses, checklist ticks and team names.
 * Anyone with the page can change them (the user asked for this). Every change is appended as a row in
 * the existing server-only comments table (page_id = MIS203_STATE_PAGE_ID, section_id = key, body = value),
 * so there is a full history and the owner can undo vandalism by setting hidden = true on rows.
 * The latest visible row per key wins.
 */

export const STATE_SESSION_LIMIT = 60; // per browser session per 10 minutes
export const STATE_PAGE_LIMIT = 120; // per minute, whoever sends
const HISTORY_LIMIT = 4000;

const NAME_RE = /^[\p{L}\p{M} .'-]*$/u;

export const stateSchema = z
  .object({
    key: z.string().max(40),
    value: z.string().trim().max(TEAM_NAME_MAX),
    session_id: z.string().uuid(),
    author_name: z.string().trim().max(40).regex(/^[\p{L}\p{M}\p{N}\p{Extended_Pictographic}‍️ .,'!?&_-]*$/u).optional().nullable(),
  })
  .strict();

export type StateRow = { section_id: string; body: string; author_name: string | null; created_at: string };
export type BoardEntry = { value: string; by: string | null; at: string };

export interface StateStore {
  history(limit: number): Promise<StateRow[]>; // newest first
  countSession(sessionId: string, sinceIso: string): Promise<number>;
  countPage(sinceIso: string): Promise<number>;
  insert(row: { section_id: string; session_id: string; author_name: string | null; body: string }): Promise<StateRow>;
}

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const json = (body: unknown, status: number) => Response.json(body, { status, headers: NO_STORE });

/** Latest row per key, newest-first input. Rows with values that are no longer valid are skipped. */
export function reduceState(rows: StateRow[]): Record<string, BoardEntry> {
  const out: Record<string, BoardEntry> = {};
  for (const r of rows) {
    if (out[r.section_id] || !STATE_KEYS.has(r.section_id) || !validValue(r.section_id, r.body)) continue;
    out[r.section_id] = { value: r.body === EMPTY_NAME ? "" : r.body, by: r.author_name, at: r.created_at };
  }
  return out;
}

function validValue(key: string, value: string): boolean {
  if (key.startsWith("n:")) return value === EMPTY_NAME || (value.length >= 2 && value.length <= TEAM_NAME_MAX && NAME_RE.test(value));
  return (TASK_STATUSES as readonly string[]).includes(value);
}

export async function handleGetState(store: StateStore) {
  return json({ state: reduceState(await store.history(HISTORY_LIMIT)) }, 200);
}

export async function handlePostState(request: Request, store: StateStore, now = new Date()) {
  let raw: unknown;
  try { raw = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const parsed = stateSchema.safeParse(raw);
  if (!parsed.success) return json({ error: "invalid_fields" }, 400);
  const d = parsed.data;
  if (!STATE_KEYS.has(d.key)) return json({ error: "unknown_key" }, 400);

  const value = d.key.startsWith("n:") ? (d.value.replace(/\s+/g, " ") || EMPTY_NAME) : d.value;
  if (!validValue(d.key, value)) return json({ error: d.key.startsWith("n:") ? "invalid_name" : "invalid_value" }, 400);
  const author = d.author_name ? d.author_name.replace(/\s+/g, " ") : "";
  if (containsPersonalData(value) || containsPersonalData(author)) return json({ error: "personal_data_not_allowed" }, 400);

  const tenMin = new Date(now.getTime() - 10 * 60_000).toISOString();
  const oneMin = new Date(now.getTime() - 60_000).toISOString();
  if ((await store.countSession(d.session_id, tenMin)) >= STATE_SESSION_LIMIT) return json({ error: "rate_limited" }, 429);
  if ((await store.countPage(oneMin)) >= STATE_PAGE_LIMIT) return json({ error: "rate_limited" }, 429);

  const row = await store.insert({ section_id: d.key, session_id: d.session_id, author_name: author || null, body: value });
  return json({ key: d.key, entry: { value: value === EMPTY_NAME ? "" : value, by: row.author_name, at: row.created_at } }, 201);
}

const TABLE = "qualifi_section_comments";
const FIELDS = "section_id,body,author_name,created_at";

/** In local development there is no service role key: keep state in memory so the page can be tried. */
const devRows: (StateRow & { session_id: string })[] = [];
function devStore(): StateStore {
  return {
    async history(limit) { return [...devRows].reverse().slice(0, limit); },
    async countSession(sessionId, since) { return devRows.filter((r) => r.session_id === sessionId && r.created_at >= since).length; },
    async countPage(since) { return devRows.filter((r) => r.created_at >= since).length; },
    async insert(row) {
      const r = { ...row, created_at: new Date().toISOString() };
      devRows.push(r);
      return r;
    },
  };
}

export async function createStateStore(): Promise<StateStore> {
  if (import.meta.env.DEV && !process.env["SUPABASE_SERVICE_ROLE_KEY"]) return devStore();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient;
  return {
    async history(limit) {
      const { data, error } = await db
        .from(TABLE)
        .select(FIELDS)
        .eq("page_id", MIS203_STATE_PAGE_ID)
        .eq("hidden", false)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as StateRow[];
    },
    async countSession(sessionId, sinceIso) {
      const { count, error } = await db.from(TABLE).select("id", { count: "exact", head: true }).eq("page_id", MIS203_STATE_PAGE_ID).eq("session_id", sessionId).gte("created_at", sinceIso);
      if (error) throw error;
      return count ?? 0;
    },
    async countPage(sinceIso) {
      const { count, error } = await db.from(TABLE).select("id", { count: "exact", head: true }).eq("page_id", MIS203_STATE_PAGE_ID).gte("created_at", sinceIso);
      if (error) throw error;
      return count ?? 0;
    },
    async insert(row) {
      const { data, error } = await db.from(TABLE).insert({ ...row, page_id: MIS203_STATE_PAGE_ID }).select(FIELDS).single();
      if (error) throw error;
      return data as StateRow;
    },
  };
}
