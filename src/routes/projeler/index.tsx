import { createFileRoute } from "@tanstack/react-router";
import { projectHead } from "@/components/projeler/ProjectPage";
import { LabMark } from "@/components/projeler/logos";
import { LISTED_LAB_PROJECTS } from "@/lib/projeler";

const TITLE = "QualiFi Lab | Projeler";
const DESC = "QualiFi Lab'de geliştirilen projeler: her biri kendi markası ve yol haritasıyla, fikirden ürüne.";

export const Route = createFileRoute("/projeler/")({
  head: () => projectHead(TITLE, DESC),
  component: LabIndex,
});

function LabIndex() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <a href="/" className="text-sm font-semibold underline-offset-4 hover:underline">← QualiFi</a>
        <div className="mt-10 flex items-center gap-3">
          <LabMark className="h-9" />
          <span className="text-sm font-semibold uppercase tracking-widest opacity-70">QualiFi Lab</span>
        </div>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Fikirden ürüne giden projeler</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed opacity-80">
          QualiFi Lab, yeni ürün fikirlerinin geliştirildiği ve sahada denendiği laboratuvar. Her proje kendi markası, kendi
          yol haritası ve kendi ölçütleriyle ilerler. Aşağıdaki aşamalar projelerin bugünkü gerçek durumunu gösterir.
        </p>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {LISTED_LAB_PROJECTS.map((p) => (
            <li key={p.slug}>
              <a
                href={`/projeler/${p.slug}`}
                className="flex h-full flex-col rounded-3xl p-6 transition-transform hover:-translate-y-1"
                style={{ background: p.colors.bg, color: p.colors.fg }}
              >
                <span className="self-start rounded-full px-3 py-1 text-xs font-semibold" style={{ background: p.colors.accent, color: p.colors.bg === "#FFD400" ? p.colors.fg : p.colors.bg }}>
                  {p.kind}
                </span>
                <h2 className="mt-6 text-2xl font-bold">{p.name}</h2>
                <p className="mt-2 flex-1 leading-relaxed opacity-85">{p.tagline}</p>
                <span className="mt-6 text-sm font-semibold opacity-75">{p.stage} →</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
