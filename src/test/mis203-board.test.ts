import { describe, expect, it } from "vitest";
import { handleGetState, handlePostState, reduceState, type StateRow, type StateStore } from "../lib/mis203-board.server";
import { COMMENT_PAGES, PUBLIC_COMMENT_PAGES } from "../lib/section-comments.server";
import { MIS203_PAGE_ID } from "../lib/mis203-content";

const session = "6f1c8a0e-1b2c-4d3e-8f90-123456789abc";
const post = (body: unknown) =>
  new Request("http://x/api/mis203-state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

function store(rows: StateRow[] = [], sessionCount = 0, pageCount = 0) {
  const inserted: { section_id: string; body: string; author_name: string | null }[] = [];
  const s: StateStore = {
    history: async () => rows,
    countSession: async () => sessionCount,
    countPage: async () => pageCount,
    insert: async (r) => { inserted.push(r); return { section_id: r.section_id, body: r.body, author_name: r.author_name, created_at: "2026-12-11T10:00:00Z" }; },
  };
  return { s, inserted };
}
const err = async (r: Response) => (await r.json()).error;

describe("mis203 board state", () => {
  it("saves a task status with its author", async () => {
    const { s, inserted } = store();
    const r = await handlePostState(post({ key: "t:d1-k1-1", value: "done", session_id: session, author_name: "Ayşe" }), s);
    expect(r.status).toBe(201);
    expect(inserted[0]).toMatchObject({ section_id: "t:d1-k1-1", body: "done", author_name: "Ayşe" });
  });

  it("rejects unknown keys and values", async () => {
    const { s, inserted } = store();
    expect(await err(await handlePostState(post({ key: "t:nope", value: "done", session_id: session }), s))).toBe("unknown_key");
    expect(await err(await handlePostState(post({ key: "t:d1-k1-1", value: "finished", session_id: session }), s))).toBe("invalid_value");
    expect(inserted).toHaveLength(0);
  });

  it("stores names, clears them with a placeholder and refuses odd names or contact data", async () => {
    const { s, inserted } = store();
    expect((await handlePostState(post({ key: "n:k2", value: "  Mehmet  Ali ", session_id: session }), s)).status).toBe(201);
    expect(inserted[0]?.body).toBe("Mehmet Ali");
    expect((await handlePostState(post({ key: "n:k2", value: "", session_id: session }), s)).status).toBe(201);
    expect(inserted[1]?.body).toBe("__");
    expect(await err(await handlePostState(post({ key: "n:k2", value: "<script>", session_id: session }), s))).toBe("invalid_name");
    expect(await err(await handlePostState(post({ key: "t:d1-k1-1", value: "done", session_id: session, author_name: "ali@x.com" }), s))).toBe("invalid_fields");
  });

  it("rate limits per session and per page", async () => {
    expect((await handlePostState(post({ key: "t:d1-k1-1", value: "done", session_id: session }), store([], 60).s)).status).toBe(429);
    expect((await handlePostState(post({ key: "t:d1-k1-1", value: "done", session_id: session }), store([], 0, 120).s)).status).toBe(429);
  });

  it("keeps the newest valid row per key", () => {
    const rows: StateRow[] = [
      { section_id: "t:d1-k1-1", body: "done", author_name: "B", created_at: "2026-12-11T12:00:00Z" },
      { section_id: "t:d1-k1-1", body: "doing", author_name: "A", created_at: "2026-12-11T11:00:00Z" },
      { section_id: "n:k1", body: "__", author_name: null, created_at: "2026-12-11T10:00:00Z" },
      { section_id: "x:bad", body: "done", author_name: null, created_at: "2026-12-11T09:00:00Z" },
    ];
    const state = reduceState(rows);
    expect(state["t:d1-k1-1"]).toMatchObject({ value: "done", by: "B" });
    expect(state["n:k1"]?.value).toBe("");
    expect(state["x:bad"]).toBeUndefined();
  });

  it("lists state", async () => {
    const r = await handleGetState(store([{ section_id: "c:ck-veri", body: "done", author_name: null, created_at: "2026-12-11T10:00:00Z" }]).s);
    expect((await r.json()).state["c:ck-veri"].value).toBe("done");
  });

  it("opens comments for the board page only", () => {
    expect(PUBLIC_COMMENT_PAGES.has(MIS203_PAGE_ID)).toBe(true);
    expect(PUBLIC_COMMENT_PAGES.has("ozsanal-case001")).toBe(false);
    expect(COMMENT_PAGES[MIS203_PAGE_ID]).toContain("d1");
  });
});
