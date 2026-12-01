import type { CSSProperties, ReactNode } from "react";
import { LabMark } from "./logos";

/**
 * Shared skeleton for QualiFi Lab project pages. Branding (colors, fonts, logo, voice) comes from
 * each project; the skeleton only fixes the order of sections so every page reads the same way.
 */
export type ProjectTheme = {
  bg: string;
  fg: string;
  muted: string;
  surface: string;
  accent: string;
  accentFg: string;
  /** Accent color that stays readable as text and borders on the page background. */
  ink: string;
  border: string;
  display: string;
  body: string;
  /** Uppercase, tightly set headings (Spotra) vs. normal case. */
  shout?: boolean;
};

export type ProjectContent = {
  lang: "tr" | "en";
  logo: ReactNode;
  kind: string;
  stage: string;
  title: string;
  lead: string;
  problemTitle: string;
  problem: string[];
  stepsTitle: string;
  steps: { title: string; text: string }[];
  sidesTitle: string;
  sides: { title: string; points: string[] }[];
  differenceTitle: string;
  difference: { title: string; text: string }[];
  roadmapTitle: string;
  roadmap: { phase: string; title: string; text: string; current?: boolean }[];
  cta: { title: string; text: string; label: string; href: string };
  /** Optional link to a working demo, shown as the main hero button. */
  demo?: { label: string; href: string; note?: string };
  /** Optional quick links (e.g. a live app's pages), shown right after the hero. */
  links?: { title: string; items: { label: string; href: string; text: string }[] };
};

const LABELS = {
  tr: { lab: "QualiFi Lab projesi", now: "Şu an", back: "Tüm projeler", honest: "Bu sayfa geliştirme aşamasındaki bir projeyi anlatır. Henüz kullanıcı, müşteri ya da ortaklık iddiası yoktur." },
  en: { lab: "A QualiFi Lab project", now: "Now", back: "All projects", honest: "This page describes a project in development. It makes no claim of existing users, customers or partners." },
};

export function ProjectPage({ theme: t, content: c }: { theme: ProjectTheme; content: ProjectContent }) {
  const l = LABELS[c.lang];
  const vars = { background: t.bg, color: t.fg, fontFamily: t.body } satisfies CSSProperties;
  const display: CSSProperties = { fontFamily: t.display, textTransform: t.shout ? "uppercase" : undefined, letterSpacing: t.shout ? "-0.01em" : "-0.02em" };
  const card: CSSProperties = { background: t.surface, borderColor: t.border };

  return (
    <main lang={c.lang} className="min-h-screen" style={vars}>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="min-w-0">{c.logo}</div>
        <a href="/projeler" className="flex shrink-0 items-center gap-2 text-sm font-medium opacity-80 hover:opacity-100" style={{ color: t.fg }}>
          <LabMark className="h-5" />
          <span className="hidden sm:inline">{l.back}</span>
        </a>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full px-3 py-1" style={{ background: t.accent, color: t.accentFg }}>{c.kind}</span>
          <span className="rounded-full border px-3 py-1" style={{ borderColor: t.border, color: t.muted }}>{c.stage}</span>
        </div>
        <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] sm:text-6xl" style={display}>{c.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl" style={{ color: t.muted }}>{c.lead}</p>
        {c.demo ? (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={c.demo.href} className="inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: t.accent, color: t.accentFg }}>
              {c.demo.label}
            </a>
            <a href={c.cta.href} className="inline-block rounded-xl border px-6 py-3 font-semibold" style={{ borderColor: t.border, color: t.fg }}>
              {c.cta.label}
            </a>
            {c.demo.note ? <p className="w-full text-sm" style={{ color: t.muted }}>{c.demo.note}</p> : null}
          </div>
        ) : (
          <a href={c.cta.href} className="mt-8 inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: t.accent, color: t.accentFg }}>
            {c.cta.label}
          </a>
        )}
      </section>

      {c.links ? (
        <Block title={c.links.title} display={display}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {c.links.items.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block h-full rounded-2xl border p-5 transition-transform hover:-translate-y-0.5" style={card}>
                  <span className="font-bold" style={{ color: t.ink }}>{l.label} →</span>
                  <span className="mt-1 block text-sm leading-relaxed" style={{ color: t.muted }}>{l.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <Block title={c.problemTitle} display={display}>
        <div className="grid gap-4 md:grid-cols-3">
          {c.problem.map((p) => (
            <p key={p} className="rounded-2xl border p-5 leading-relaxed" style={card}>{p}</p>
          ))}
        </div>
      </Block>

      <Block title={c.stepsTitle} display={display}>
        <ol className="grid gap-4 md:grid-cols-3">
          {c.steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border p-5" style={card}>
              <span className="text-sm font-bold" style={{ color: t.ink }}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed" style={{ color: t.muted }}>{s.text}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block title={c.sidesTitle} display={display}>
        <div className="grid gap-4 md:grid-cols-2">
          {c.sides.map((s) => (
            <div key={s.title} className="rounded-2xl border p-6" style={card}>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed" style={{ color: t.muted }}>
                {s.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Block>

      <Block title={c.differenceTitle} display={display}>
        <div className="grid gap-4 sm:grid-cols-2">
          {c.difference.map((d) => (
            <div key={d.title} className="border-l-4 py-1 pl-4" style={{ borderColor: t.ink }}>
              <h3 className="font-bold">{d.title}</h3>
              <p className="mt-1 leading-relaxed" style={{ color: t.muted }}>{d.text}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block title={c.roadmapTitle} display={display}>
        <ol className="grid gap-3 md:grid-cols-4">
          {c.roadmap.map((r) => (
            <li key={r.phase} className="rounded-2xl border p-5" style={r.current ? { ...card, borderColor: t.ink, borderWidth: 2 } : card}>
              <div className="flex items-center justify-between text-xs font-semibold" style={{ color: t.muted }}>
                <span>{r.phase}</span>
                {r.current && <span className="rounded-full px-2 py-0.5" style={{ background: t.accent, color: t.accentFg }}>{l.now}</span>}
              </div>
              <h3 className="mt-2 font-bold">{r.title}</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: t.muted }}>{r.text}</p>
            </li>
          ))}
        </ol>
      </Block>

      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="rounded-3xl p-8 sm:p-12" style={{ background: t.accent, color: t.accentFg }}>
          <h2 className="text-3xl font-extrabold sm:text-4xl" style={display}>{c.cta.title}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed opacity-90">{c.cta.text}</p>
          <a href={c.cta.href} className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: t.accentFg, color: t.accent }}>
            {c.cta.label}
          </a>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl border-t px-5 py-8 text-sm sm:px-8" style={{ borderColor: t.border, color: t.muted }}>
        <a href="/projeler" className="font-semibold hover:underline" style={{ color: t.fg }}>{l.lab}</a>
        <p className="mt-2 max-w-2xl">{l.honest}</p>
      </footer>
    </main>
  );
}

function Block({ title, display, children }: { title: string; display: CSSProperties; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <h2 className="mb-6 text-2xl font-extrabold sm:text-3xl" style={display}>{title}</h2>
      {children}
    </section>
  );
}

export function projectHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
