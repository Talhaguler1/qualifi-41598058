import { createFileRoute } from "@tanstack/react-router";
import { projectHead } from "@/components/projeler/ProjectPage";
import { Mis203Page } from "@/components/projeler/mis203/Mis203Page";

const TITLE = "MIS203 | Anadolu Futbol Ligi ekip panosu";
const DESC = "MIS203 dönem projesi (Konu 09): 5 kişilik ekibin 4 günlük planı, görev durumları ve yorumları.";

export const Route = createFileRoute("/projeler/mis203-futbol/")({
  head: () => {
    const head = projectHead(TITLE, DESC);
    // Open, editable team board: reachable by link, kept out of search results.
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: Mis203Page,
});
