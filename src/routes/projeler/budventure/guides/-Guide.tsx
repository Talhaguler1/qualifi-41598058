import type { CSSProperties, ReactNode } from "react";
import { projectHead } from "@/components/projeler/ProjectPage";

/** Shared Budventure practical guide layout. Files starting with "-" are not routes. */
export type GuideFact = { label: string; value: string; note?: string };
export type GuideSection = { title: string; body?: ReactNode; steps?: ReactNode[]; bullets?: ReactNode[] };
export type GuideData = {
  slug: string;
  kicker: string;
  title: string;
  lead: string;
  facts: GuideFact[];
  sections: GuideSection[];
  sources: [string, string][];
};

export const GUIDES: [string, string][] = [
  ["imei", "Phones from abroad (IMEI)"],
  ["residence-permit", "Student residence permit"],
  ["banking", "Bank account and money"],
  ["transport", "Transport cards and fares"],
];


const ORIGIN = "https://qualifilab.com";
/** Canonical URL, Open Graph URL/image and the icon for a Budventure page. */
export function seoExtras(path: string) {
  return {
    meta: [
      { property: "og:url", content: ORIGIN + path },
      { property: "og:image", content: ORIGIN + "/projeler/budventure/logo.png" },
      { property: "og:site_name", content: "Budventure · QualiFi Lab" },
    ],
    links: [
      { rel: "canonical", href: ORIGIN + path },
      { rel: "icon", href: "/projeler/budventure/logo.png", type: "image/png" },
    ],
  };
}

export function guideHead(slug: string, title: string, description: string) {
  const base = projectHead(`${title} | Budventure`, description), extra = seoExtras(`/projeler/budventure/guides/${slug}`);
  return { meta: [...base.meta, ...extra.meta], links: extra.links };
}

const ink = "#1c1d2d", green = "#3a8456", muted = "#4d4e63", border = "#ece4cc", sun = "#fff4d1";
const display: CSSProperties = { fontFamily: "ui-rounded, 'Segoe UI Variable Display', 'Onest Variable', system-ui, sans-serif", letterSpacing: "-0.02em" };

export function Guide({ g }: { g: GuideData }) {
  return (
    <main lang="en" className="min-h-screen" style={{ background: "#fffdf6", color: ink, fontFamily: "'Onest Variable', system-ui, sans-serif" }}>
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a href="/projeler/budventure" aria-label="Budventure">
          <img src="/projeler/budventure/logo.png" alt="Budventure" className="h-12 w-auto" width={480} height={320} />
        </a>
        <a href="/projeler/budventure/app/index.html" className="rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "#4c9d68" }}>
          Try the Budventure demo
        </a>
      </header>

      <article className="mx-auto max-w-4xl px-5 pb-20 sm:px-8">
        <p className="text-sm font-semibold" style={{ color: green }}>{g.kicker} · Updated November 2026</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl" style={display}>{g.title}</h1>
        <p className="mt-5 text-lg leading-relaxed" style={{ color: muted }}>{g.lead}</p>

        <section className="mt-8 grid gap-3 sm:grid-cols-3" aria-label="Key facts">
          {g.facts.map((f) => (
            <div key={f.label} className="rounded-2xl border p-5" style={{ borderColor: border, background: "#fff" }}>
              <p className="text-sm font-semibold" style={{ color: muted }}>{f.label}</p>
              <p className="mt-1 text-2xl font-extrabold" style={{ ...display, color: green }}>{f.value}</p>
              {f.note ? <p className="mt-1 text-sm" style={{ color: muted }}>{f.note}</p> : null}
            </div>
          ))}
        </section>

        {g.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="text-2xl font-extrabold sm:text-3xl" style={display}>{s.title}</h2>
            {s.body ? <div className="mt-3 leading-relaxed" style={{ color: muted }}>{s.body}</div> : null}
            {s.steps ? (
              <ol className="mt-4 grid gap-3">
                {s.steps.map((step, i) => (
                  <li key={i} className="flex gap-4 rounded-2xl border p-4" style={{ borderColor: border, background: "#fff" }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ background: "#4c9d68" }} aria-hidden="true">{i + 1}</span>
                    <div className="leading-relaxed">{step}</div>
                  </li>
                ))}
              </ol>
            ) : null}
            {s.bullets ? (
              <ul className="mt-4 grid list-disc gap-2 pl-6 leading-relaxed" style={{ color: muted }}>
                {s.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="mt-12 rounded-3xl p-7 sm:p-10" style={{ background: ink, color: "#fff" }}>
          <h2 className="text-2xl font-extrabold sm:text-3xl" style={display}>Put it in your budget before you arrive</h2>
          <p className="mt-3 max-w-2xl leading-relaxed" style={{ color: "#fff6dc" }}>
            Budventure sets aside arrival costs like the residence permit card, health insurance, IMEI registration and your transit card, then estimates how much you can spend each day in lira. Free, no account, and your data stays on your phone.
          </p>
          <a href="/projeler/budventure/app/index.html" className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: "#ffcc4d", color: ink }}>
            Try the Budventure demo
          </a>
        </section>

        <nav className="mt-12" aria-label="More guides">
          <h2 className="text-xl font-extrabold" style={display}>More guides</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {GUIDES.filter(([slug]) => slug !== g.slug).map(([slug, label]) => (
              <a key={slug} href={`/projeler/budventure/guides/${slug}`} className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: border, background: "#fff" }}>{label}</a>
            ))}
            <a href="/projeler/budventure/cities/istanbul" className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: border, background: sun }}>City cost guides</a>
          </div>
        </nav>

        <section className="mt-12">
          <h2 className="text-xl font-extrabold" style={display}>Sources</h2>
          <ul className="mt-3 grid gap-2 text-sm" style={{ color: muted }}>
            {g.sources.map(([label, href]) => (
              <li key={href}><a href={href} className="underline" rel="noopener noreferrer" target="_blank">{label}</a></li>
            ))}
          </ul>
          <p className="mt-6 text-sm" style={{ color: muted }}>
            Rules and fees change, often every January. This guide is general information, not legal or financial advice: always check with your host university's international office and the official sites. A QualiFi Lab project in development.
          </p>
        </section>
      </article>
    </main>
  );
}
