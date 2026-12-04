import { createFileRoute } from "@tanstack/react-router";
import { projectHead } from "@/components/projeler/ProjectPage";
import { PrivateCasePage } from "@/components/projeler/private-case-page";

const TITLE = "QualiFi | Özel çalışma";
const DESC = "Yalnız doğrulanmış yönetici hesabına açık QualiFi çalışma alanı.";

export const Route = createFileRoute("/projeler/ozsanal-case001/")({
  head: () => {
    const head = projectHead(TITLE, DESC);
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: PrivateCasePage,
});
