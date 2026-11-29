import { createFileRoute } from "@tanstack/react-router";
import { sitemapXml } from "@/lib/qualifi-serve";
import { xmlResponse } from "@/lib/projeler";

export const Route = createFileRoute("/sitemap-qualifi.xml")({
  server: { handlers: { GET: ({ request }) => xmlResponse(sitemapXml(new URL(request.url).origin)) } },
});
