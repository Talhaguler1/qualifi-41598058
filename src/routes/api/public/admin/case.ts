import { createFileRoute } from "@tanstack/react-router";
import { withAccountsDeps } from "@/lib/accounts.server";
import { withPrivateCaseAccess } from "@/lib/private-case.server";
import appCss from "@/styles.css?url";

export const Route = createFileRoute("/api/public/admin/case")({
  server: {
    handlers: {
      POST: ({ request }) => withAccountsDeps(request, (r, deps) => withPrivateCaseAccess(r, deps, async () => {
        const { default: script } = await import("virtual:private-case");
        const safeScript = script.replaceAll("</script", "<\\/script");
        const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="${appCss}"><title>QualiFi | Özel çalışma</title></head><body><div id="case-root"></div><script>${safeScript}</script></body></html>`;
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      })),
    },
  },
});