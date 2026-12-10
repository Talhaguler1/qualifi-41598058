import { createFileRoute } from "@tanstack/react-router";
import { createCommentStore, handleListComments, handlePostComment, PUBLIC_COMMENT_PAGES } from "@/lib/section-comments.server";
import { withCaseRequest } from "@/lib/private-case.server";

const unavailable = (error: unknown) => {
  console.error("section comments failed", error);
  return Response.json({ error: "storage_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
};

/** Page id of a POST body, read from a copy so the handler can still read the original. */
async function postedPageId(request: Request): Promise<string> {
  try {
    const body: unknown = await request.clone().json();
    return body && typeof body === "object" && typeof (body as { page_id?: unknown }).page_id === "string" ? (body as { page_id: string }).page_id : "";
  } catch {
    return "";
  }
}

export const Route = createFileRoute("/api/comments")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const list = async () => {
          try { return await handleListComments(request, await createCommentStore()); } catch (e) { return unavailable(e); }
        };
        // Open pages need no sign-in; every other page stays owner-only.
        if (PUBLIC_COMMENT_PAGES.has(new URL(request.url).searchParams.get("page") ?? "")) return list();
        return withCaseRequest(request, list);
      },
      POST: async ({ request }) => {
        const post = async () => {
          try { return await handlePostComment(request, await createCommentStore()); } catch (e) { return unavailable(e); }
        };
        if (PUBLIC_COMMENT_PAGES.has(await postedPageId(request))) return post();
        return withCaseRequest(request, post);
      },
    },
  },
});
