import { createFileRoute } from "@tanstack/react-router";
import { projectSitemapXml, xmlResponse } from "@/lib/projeler";

export const Route = createFileRoute("/projeler/endgame-arena/sitemap.xml")({
  server: { handlers: { GET: ({ request }) => xmlResponse(projectSitemapXml(new URL(request.url).origin, "endgame-arena")) } },
});
