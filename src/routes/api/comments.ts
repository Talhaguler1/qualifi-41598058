import { createFileRoute } from "@tanstack/react-router";
import { createCommentStore, handleListComments, handlePostComment } from "@/lib/section-comments.server";
import { withCaseRequest } from "@/lib/private-case.server";

const unavailable = (error: unknown) => {
  console.error("section comments failed", error);
  return Response.json({ error: "storage_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
};

export const Route = createFileRoute("/api/comments")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        return withCaseRequest(request, async () => {
          try { return await handleListComments(request, await createCommentStore()); } catch (e) { return unavailable(e); }
        });
      },
      POST: async ({ request }) => {
        return withCaseRequest(request, async () => {
          try { return await handlePostComment(request, await createCommentStore()); } catch (e) { return unavailable(e); }
        });
      },
    },
  },
});
