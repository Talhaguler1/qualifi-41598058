import { createFileRoute } from "@tanstack/react-router";
import { projectHead } from "@/components/projeler/ProjectPage";
import { CasePage } from "@/components/projeler/ozsanal/CasePage";

const TITLE = "CASE #001 | Reklamdan mağaza satışına ölçüm";
const DESC = "[Sansürlendi] Innovation Lab CASE #001 için hazırlanan çalışma: reklam gösteriminden mağaza satışına müşteri yolculuğunu, form doldurmayan müşteriyi de kapsayacak şekilde ölçmek.";

export const Route = createFileRoute("/projeler/ozsanal-case001/")({
  head: () => {
    const head = projectHead(TITLE, DESC);
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: CasePage,
});
