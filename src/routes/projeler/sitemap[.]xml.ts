import { createFileRoute } from "@tanstack/react-router";
import { urlsetXml, xmlResponse } from "@/lib/projeler";

export const Route = createFileRoute("/projeler/sitemap.xml")({
  server: { handlers: { GET: ({ request }) => xmlResponse(urlsetXml(new URL(request.url).origin, ["/projeler"])) } },
});
