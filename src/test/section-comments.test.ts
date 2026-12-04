import { describe, expect, it } from "vitest";
import { handleListComments, handlePostComment, type CommentStore, type NewComment } from "../lib/section-comments.server";

const base = { page_id: "ozsanal-case001", section_id: "kpi", session_id: "6f1c8a0e-1b2c-4d3e-8f90-123456789abc", body: "Eşleşme oranı nasıl ölçülüyor?" };
const post = (body: unknown) =>
  new Request("http://x/api/comments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
function store(session = 0, page = 0) {
  const rows: NewComment[] = [];
  const s: CommentStore = {
    list: async () => [],
    countSession: async () => session,
    countPage: async () => page,
    insert: async (r) => { rows.push(r); return { id: "c1", section_id: r.section_id, author_name: r.author_name, body: r.body, created_at: "2026-12-04T10:00:00Z" }; },
  };
  return { s, rows };
}
const err = async (r: Response) => (await r.json()).error;

describe("section comments", () => {
  it("saves an anonymous comment", async () => {
    const { s, rows } = store();
    expect((await handlePostComment(post(base), s)).status).toBe(201);
    expect(rows[0]?.author_name).toBeNull();
  });
  it("keeps a trimmed name", async () => {
    const { s, rows } = store();
    await handlePostComment(post({ ...base, author_name: "  Ayşe  Yılmaz " }), s);
    expect(rows[0]?.author_name).toBe("Ayşe Yılmaz");
  });
  it("rejects an unknown page or section", async () => {
    const { s } = store();
    expect((await handlePostComment(post({ ...base, page_id: "x" }), s)).status).toBe(400);
    expect((await handlePostComment(post({ ...base, section_id: "hero" }), s)).status).toBe(400);
  });
  it("rejects emails, phone numbers and links", async () => {
    const { s, rows } = store();
    expect(await err(await handlePostComment(post({ ...base, body: "yaz bana ali@firma.com" }), s))).toBe("personal_data_not_allowed");
    expect(await err(await handlePostComment(post({ ...base, body: "ara 0532 123 45 67" }), s))).toBe("personal_data_not_allowed");
    expect(await err(await handlePostComment(post({ ...base, body: "bakın https://spam.example" }), s))).toBe("links_not_allowed");
    expect(rows).toHaveLength(0);
  });
  it("accepts playful names but not markup", async () => {
    const { s, rows } = store();
    expect((await handlePostComment(post({ ...base, author_name: "Uykucu Porsuk 42 🦡" }), s)).status).toBe(201);
    expect(rows[0]?.author_name).toBe("Uykucu Porsuk 42 🦡");
    expect(await err(await handlePostComment(post({ ...base, author_name: "<b>x</b>" }), s))).toBe("invalid_name");
  });
  it("rejects extra fields and long bodies", async () => {
    const { s } = store();
    expect((await handlePostComment(post({ ...base, hidden: false }), s)).status).toBe(400);
    expect((await handlePostComment(post({ ...base, body: "a".repeat(601) }), s)).status).toBe(400);
  });
  it("drops honeypot submissions silently", async () => {
    const { s, rows } = store();
    expect((await handlePostComment(post({ ...base, website: "x" }), s)).status).toBe(201);
    expect(rows).toHaveLength(0);
  });
  it("rate limits by session and by page", async () => {
    expect((await handlePostComment(post(base), store(5).s)).status).toBe(429);
    expect((await handlePostComment(post(base), store(0, 30).s)).status).toBe(429);
  });
  it("lists only known pages", async () => {
    const { s } = store();
    expect((await handleListComments(new Request("http://x/api/comments?page=ozsanal-case001"), s)).status).toBe(200);
    expect((await handleListComments(new Request("http://x/api/comments?page=nope"), s)).status).toBe(404);
  });
});
