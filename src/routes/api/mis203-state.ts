import { createFileRoute } from "@tanstack/react-router";
import { createStateStore, handleGetState, handlePostState } from "@/lib/mis203-board.server";

const unavailable = (error: unknown) => {
  console.error("mis203 board state failed", error);
  return Response.json({ error: "storage_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
};

export const Route = createFileRoute("/api/mis203-state")({
  server: {
    handlers: {
      GET: async () => {
        try { return await handleGetState(await createStateStore()); } catch (e) { return unavailable(e); }
      },
      POST: async ({ request }) => {
        try { return await handlePostState(request, await createStateStore()); } catch (e) { return unavailable(e); }
      },
    },
  },
});
