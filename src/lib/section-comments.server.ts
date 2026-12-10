import { z } from "zod";
import { containsPersonalData } from "./demo-interactions.server";
import { COMMENT_SECTIONS, MIS203_PAGE_ID } from "./mis203-content";

/** Pages that accept section comments, and the sections each one has. */
export const COMMENT_PAGES: Record<string, readonly string[]> = {
  "ozsanal-case001": [
    "yolculuk", "karar", "simulasyon", "senaryolar", "isleyis", "demografi", "cinsiyet",
    "testler", "kreatif", "kpi", "risk", "pilot", "dogrulama", "arastirma",
  ],
  [MIS203_PAGE_ID]: COMMENT_SECTIONS.map(([id]) => id),
};

/**
 * Pages whose comments are open to anyone with the link (no sign-in). Every other page stays
 * behind the verified owner check in the API route.
 */
export const PUBLIC_COMMENT_PAGES: ReadonlySet<string> = new Set([MIS203_PAGE_ID]);

export const COMMENT_BODY_MAX = 600;
export const COMMENT_NAME_MAX = 40;
/** Per browser session: at most this many comments in 10 minutes. */
export const COMMENT_SESSION_LIMIT = 5;
/** Per page: at most this many comments a minute, whoever sends them. */
export const COMMENT_PAGE_LIMIT = 30;
const LIST_LIMIT = 500;

const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|tr|ru|xyz|info|biz)\b)/i;

export const commentSchema = z
  .object({
    page_id: z.string(),
    section_id: z.string(),
    session_id: z.string().uuid(),
    author_name: z
      .string()
      .trim()
      .max(COMMENT_NAME_MAX)
      .regex(/^[\p{L}\p{M}\p{N}\p{Extended_Pictographic}\u200d\ufe0f .,'!?&_-]*$/u, "invalid_name")
      .optional()
      .nullable(),
    body: z.string().trim().min(2).max(COMMENT_BODY_MAX),
    /** Honeypot: hidden in the form, so only bots fill it. */
    website: z.string().max(200).optional(),
  })
  .strict();

export type PublicComment = {
  id: string;
  section_id: string;
  author_name: string | null;
  body: string;
  created_at: string;
};

export type NewComment = {
  page_id: string;
  section_id: string;
  session_id: string;
  author_name: string | null;
  body: string;
};

export interface CommentStore {
  list(pageId: string, limit: number): Promise<PublicComment[]>;
  countSession(sessionId: string, sinceIso: string): Promise<number>;
  countPage(pageId: string, sinceIso: string): Promise<number>;
  insert(row: NewComment): Promise<PublicComment>;
}

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const json = (body: unknown, status: number) => Response.json(body, { status, headers: NO_STORE });

export async function handleListComments(request: Request, store: CommentStore) {
  const pageId = new URL(request.url).searchParams.get("page") ?? "";
  if (!COMMENT_PAGES[pageId]) return json({ error: "unknown_page" }, 404);
  return json({ comments: await store.list(pageId, LIST_LIMIT) }, 200);
}

export async function handlePostComment(request: Request, store: CommentStore, now = new Date()) {
  let raw: unknown;
  try { raw = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const parsed = commentSchema.safeParse(raw);
  if (!parsed.success) {
    const name = parsed.error.issues.some((i) => i.message === "invalid_name");
    return json({ error: name ? "invalid_name" : "invalid_fields" }, 400);
  }
  const d = parsed.data;
  const sections = COMMENT_PAGES[d.page_id];
  if (!sections || !sections.includes(d.section_id)) return json({ error: "unknown_section" }, 400);
  // Pretend success to a bot, store nothing.
  if (d.website) return json({ ok: true }, 201);

  const name = d.author_name ? d.author_name.replace(/\s+/g, " ") : "";
  const body = d.body.replace(/\n{3,}/g, "\n\n");
  if (containsPersonalData(body) || containsPersonalData(name)) return json({ error: "personal_data_not_allowed" }, 400);
  if (LINK_RE.test(body) || LINK_RE.test(name)) return json({ error: "links_not_allowed" }, 400);

  const tenMin = new Date(now.getTime() - 10 * 60_000).toISOString();
  const oneMin = new Date(now.getTime() - 60_000).toISOString();
  if ((await store.countSession(d.session_id, tenMin)) >= COMMENT_SESSION_LIMIT) return json({ error: "rate_limited" }, 429);
  if ((await store.countPage(d.page_id, oneMin)) >= COMMENT_PAGE_LIMIT) return json({ error: "rate_limited" }, 429);

  const comment = await store.insert({
    page_id: d.page_id,
    section_id: d.section_id,
    session_id: d.session_id,
    author_name: name || null,
    body,
  });
  return json({ comment }, 201);
}

const TABLE = "qualifi_section_comments";
const PUBLIC_FIELDS = "id,section_id,author_name,body,created_at";

/** Local development has no service role key: keep comments in memory so pages can be tried. */
const devComments: (PublicComment & { page_id: string; session_id: string })[] = [];
function devCommentStore(): CommentStore {
  return {
    async list(pageId, limit) { return devComments.filter((c) => c.page_id === pageId).slice(0, limit); },
    async countSession(sessionId, since) { return devComments.filter((c) => c.session_id === sessionId && c.created_at >= since).length; },
    async countPage(pageId, since) { return devComments.filter((c) => c.page_id === pageId && c.created_at >= since).length; },
    async insert(row) {
      const c = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      devComments.push(c);
      return { id: c.id, section_id: c.section_id, author_name: c.author_name, body: c.body, created_at: c.created_at };
    },
  };
}

export async function createCommentStore(): Promise<CommentStore> {
  if (import.meta.env.DEV && !process.env["SUPABASE_SERVICE_ROLE_KEY"]) return devCommentStore();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // The table is not in the generated types until Lovable regenerates them.
  const db = supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient;
  return {
    async list(pageId, limit) {
      const { data, error } = await db
        .from(TABLE)
        .select(PUBLIC_FIELDS)
        .eq("page_id", pageId)
        .eq("hidden", false)
        .order("created_at", { ascending: true })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as PublicComment[];
    },
    async countSession(sessionId, sinceIso) {
      const { count, error } = await db.from(TABLE).select("id", { count: "exact", head: true }).eq("session_id", sessionId).gte("created_at", sinceIso);
      if (error) throw error;
      return count ?? 0;
    },
    async countPage(pageId, sinceIso) {
      const { count, error } = await db.from(TABLE).select("id", { count: "exact", head: true }).eq("page_id", pageId).gte("created_at", sinceIso);
      if (error) throw error;
      return count ?? 0;
    },
    async insert(row) {
      const { data, error } = await db.from(TABLE).insert(row).select(PUBLIC_FIELDS).single();
      if (error) throw error;
      return data as PublicComment;
    },
  };
}
