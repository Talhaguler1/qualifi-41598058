import { createFileRoute } from "@tanstack/react-router";
import { sitemapIndexXml, xmlResponse } from "@/lib/projeler";

// Sitemap index: QualiFi's own pages live in /sitemap-qualifi.xml, each QualiFi Lab project has its own map.
export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: ({ request }) => xmlResponse(sitemapIndexXml(new URL(request.url).origin)) } },
});
