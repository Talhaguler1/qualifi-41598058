import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LabMark } from "../logos";
import { CommentsProvider, SectionBubble } from "./Comments";
import {
  ALT_PLAN,
  CODE_CONTROLS,
  CODE_QA,
  CODE_STEPS,
  CREATIVE,
  CRITERIA,
  DEMO_ROWS,
  DEMO_TO_TESTS,
  DEMO_WARNINGS,
  EXCEPTIONS,
  EXTENSION,
  GAP_CAUSES,
  GATES,
  KPIS,
  KVKK_CONTROLS,
  MATRIX_ROWS,
  MATRIX_SCORES,
  PERSONAS,
  QUESTIONS,
  RESEARCH,
  RISKS,
  RULES,
  SCENARIOS,
  SHEETS,
  STAGES,
  TEST_CARDS,
  VERIFY,
} from "./data";

const C = {
  bg: "#F6F4EE",
  white: "#FFFFFF",
  ink: "#1B1F3B",
  ink2: "#262B4F",
  muted: "#5B6078",
  faint: "#9AA0B8",
  line: "#E3E0D6",
  accent: "#FF5A36",
  teal: "#0F9D8A",
  red: "#C0392B",
};
const display = { fontFamily: "'Schibsted Grotesk Variable', system-ui, sans-serif", letterSpacing: "-0.025em" };
const EASE = "cubic-bezier(.6,0,.2,1)";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True once the element has scrolled into view (immediately when the user prefers reduced motion). */
function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? "none" : "translateY(28px)",
        transition: `opacity .8s ${EASE} ${delay}ms, transform .8s ${EASE} ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/** Staggered entrance for list items once their container is in view. */
function stg(seen: boolean, i: number, step = 80): CSSProperties {
  return seen ? { animation: `cfade .6s ${EASE} ${i * step}ms both` } : { opacity: 0 };
}

const MOTION_CSS = `
@keyframes cfade { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
.cfade { animation: cfade .5s ${EASE} both }
@keyframes cpulse { 0%,100% { box-shadow: 0 0 0 0 rgba(255,90,54,.55) } 70% { box-shadow: 0 0 0 12px rgba(255,90,54,0) } }
.cpulse { animation: cpulse 2s ease-out infinite }
@keyframes cbob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(6px) } }
.cbob { animation: cbob 1.8s ease-in-out infinite }
@keyframes cdraw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
.cdraw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: cdraw .55s cubic-bezier(.4,0,.2,1) forwards }
@media (prefers-reduced-motion: reduce) { .cfade, .cbob, .cpulse { animation: none } .cdraw { animation: none; stroke-dashoffset: 0 } }
`;

/** Space / PageDown / ArrowDown moves to the next slide and centres it; Shift+Space / PageUp / ArrowUp goes back. */
function useSlideKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest("[data-comments]"))) return;
      const fwd = (e.key === " " && !e.shiftKey) || e.key === "PageDown" || e.key === "ArrowDown";
      const back = (e.key === " " && e.shiftKey) || e.key === "PageUp" || e.key === "ArrowUp";
      if (!fwd && !back) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const targets = [...document.querySelectorAll<HTMLElement>("[data-slide]")]
        .map((el) => {
          const r = el.getBoundingClientRect();
          const top = r.top + y;
          return r.height <= vh ? Math.max(0, top - (vh - r.height) / 2) : top;
        })
        .sort((a, b) => a - b);
      let to: number;
      if (fwd) {
        const next = targets.find((v) => v > y + 4);
        // Inside a section taller than the screen: page through it before jumping on.
        to = next !== undefined && next - y <= vh * 1.15 ? next : y + vh * 0.85;
      } else {
        const prev = [...targets].reverse().find((v) => v < y - 4);
        to = prev !== undefined && y - prev <= vh * 1.15 ? prev : Math.max(0, y - vh * 0.85);
      }
      e.preventDefault();
      window.scrollTo({ top: to, behavior: reduced() ? "auto" : "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function CasePage() {
  useSlideKeys();
  return (
    <main lang="tr" className="min-h-screen" style={{ background: C.bg, color: C.ink, fontFamily: "'Onest Variable', system-ui, sans-serif" }}>
      <style>{MOTION_CSS}</style>
      <CommentsProvider pageId="ozsanal-case001" sections={NAV}>
      <Hero />
      <Story />
      <Journey />
      <Matrix />
      <Simulation />
      <Sheets />
      <Mechanics />
      <Demographics />
      <GenderGap />
      <Tests />
      <Creative />
      <KpiChain />
      <Risk />
      <Pilot />
      <Verify />
      <ResearchAreas />
      <Progress />
      </CommentsProvider>
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm sm:px-8" style={{ color: C.muted }}>
        <a href="/projeler" className="font-semibold hover:underline" style={{ color: C.ink }}>QualiFi Lab projesi</a>
        <p className="mt-2 max-w-3xl">
          Çalışma taslağıdır. [Sansürlendi] firmasının gerçek müşteri ve reklam verileri burada yer almaz; örnekler, kodlar, kişiler ve simülasyon değerleri kurgusaldır.
        </p>
      </footer>
    </main>
  );
}

/* ---------- Layout ---------- */

type Tone = "dark" | "light" | "white";

function Band({ id, tone = "light", kicker, title, children }: { id: string; tone?: Tone; kicker: ReactNode; title: string; children: ReactNode }) {
  const style = tone === "dark" ? { background: C.ink, color: C.bg } : tone === "white" ? { background: C.white } : undefined;
  return (
    <section id={id} data-slide className="relative flex min-h-screen items-center" style={style}>
      <SectionBubble id={id} dark={tone === "dark"} />
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <Reveal>
          <p className="text-sm font-bold" style={{ color: C.accent }}>{kicker}</p>
          <h2 className="mt-2 max-w-4xl text-3xl font-extrabold leading-[1.05] sm:text-[2.4rem]" style={display}>{title}</h2>
        </Reveal>
        <Reveal delay={150} className="mt-7">{children}</Reveal>
      </div>
    </section>
  );
}

/** "Hedef 1 · Ölçüm" style kicker plus the brief page it answers. */
function Kick({ goal, text, page }: { goal: 0 | 1 | 2; text: string; page: string }) {
  const g = goal === 1 ? "Hedef 1 · Ölçüm" : goal === 2 ? "Hedef 2 · Optimizasyon" : "Hedef 1 + 2";
  return (
    <>
      {g} <span style={{ opacity: 0.55 }}>·</span> {text} <span style={{ opacity: 0.55 }}>· brif {page}</span>
    </>
  );
}

function Tabs<T extends string>({ items, value, onChange, dark }: { items: [T, string][]; value: T; onChange: (v: T) => void; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([id, label]) => {
        const on = id === value;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className="rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors"
            style={on ? { background: C.accent, color: "#fff" } : { background: dark ? "rgba(255,255,255,0.08)" : "rgba(27,31,59,0.06)" }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function Label({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className="text-xs font-bold uppercase tracking-wider" style={{ color: dark ? C.faint : C.muted }}>{children}</p>;
}

function Chip({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "soft" | "teal" | "red" | "accent" }) {
  const s: Record<string, CSSProperties> = {
    ink: { background: C.ink, color: C.bg },
    soft: { background: "rgba(27,31,59,0.06)", color: C.ink },
    teal: { background: "#E6F4F1", color: C.teal },
    red: { background: "#FDECEC", color: C.red },
    accent: { background: C.accent, color: "#fff" },
  };
  return <span className="inline-block rounded-lg px-2.5 py-1 text-sm font-medium" style={s[tone]}>{children}</span>;
}

/* ---------- 1. Hero: the two goals ---------- */

const NAV: [string, string][] = [
  ["yolculuk", "Yolculuk"],
  ["karar", "Karar"],
  ["simulasyon", "Simülasyon"],
  ["senaryolar", "Senaryolar"],
  ["isleyis", "İşleyiş"],
  ["demografi", "Demografi"],
  ["cinsiyet", "Cinsiyet farkı"],
  ["testler", "A/B testleri"],
  ["kreatif", "Kreatif"],
  ["kpi", "KPI"],
  ["risk", "Risk"],
  ["pilot", "Pilot"],
  ["dogrulama", "Doğrulama"],
  ["arastirma", "Araştırma"],
];

function Hero() {
  const d = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });
  const goals = [
    { n: "1", t: "Ölçüm", d: "Dijital başvuru ve temas ile Nebim satış kaydını güvenilir eşleştirmek.", how: "Senaryo A: telefon dışı alanlar · Senaryo B: kişisel kod", to: "#karar" },
    { n: "2", t: "Optimizasyon", d: "Doğru kitleye doğru görsel ve mesajla ulaşmak.", how: "Demografi farkları · kreatif, mesaj, kitle ve akış testleri", to: "#demografi" },
  ];
  return (
    <section data-slide style={{ background: `radial-gradient(60rem 30rem at 85% 10%, ${C.accent}26, transparent 60%), radial-gradient(40rem 30rem at 0% 100%, ${C.teal}22, transparent 60%), ${C.ink}`, color: C.bg }}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="flex items-center justify-between py-6">
          <div className="flex items-center gap-2 text-lg font-bold" style={display}>
            <span className="h-3 w-3 rounded-full" style={{ background: C.accent }} />
            CASE #001
          </div>
          <a href="/projeler" className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100">
            <LabMark className="h-5" />
            <span className="hidden sm:inline">Tüm projeler</span>
          </a>
        </header>
        <div className="flex min-h-[80vh] flex-col justify-center pb-12 pt-2">
          <p className="cfade text-sm font-bold" style={{ color: C.accent, ...d(0) }}>[Sansürlendi] Innovation Lab · Dijital temas → mağaza satışı</p>
          <h1 className="cfade mt-4 max-w-4xl text-5xl font-extrabold leading-[1] sm:text-6xl" style={{ ...display, ...d(120) }}>
            Hangi dijital temas, hangi nitelikli başvuruya ve hangi mağaza satışına katkı sağladı?
          </h1>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {goals.map((g, i) => (
              <a key={g.n} href={g.to} className="cfade block rounded-2xl p-5 transition-colors hover:bg-white/10" style={{ background: C.ink2, ...d(260 + i * 120) }}>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold" style={{ ...display, color: C.accent }}>{g.n}</span>
                  <span className="text-2xl font-extrabold" style={display}>{g.t}</span>
                </div>
                <p className="mt-2 text-lg opacity-90">{g.d}</p>
                <p className="mt-2 text-sm opacity-60">{g.how}</p>
              </a>
            ))}
          </div>
          <p className="cfade mt-5 max-w-3xl text-sm opacity-60" style={d(520)}>
            Uygulanabilirlik analizi, veri akışı, risk matrisi, ölçüm planı ve simülasyon. Canlı entegrasyon, gerçek satış sonucu ve reklam bütçesi kapsam dışı.
          </p>
          <nav className="cfade mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold" style={d(620)}>
            {NAV.map(([id, t], i) => (
              <a key={id} href={`#${id}`} className="opacity-70 hover:opacity-100">
                <span style={{ color: C.accent }}>{i + 1}</span> {t}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}

/* ---------- 1b. Scroll story: two break points ---------- */

const STORY = [
  { t: "Reklamı görür", d: "Meta ya da Google gösterimi sayar, ama kişiyi mağaza kaydına bağlayamaz." },
  { t: "Sayfaya gelir", d: "Yönlendirme sayfası T-Soft'ta. Ziyaret, kimliği bilinmeyen bir cihaz olarak kalır." },
  { t: "Başvurur, ama başka numarayla", d: "Formda iş telefonu, kasada kişisel numara. Tek anahtar telefon olduğu için bağ kopar (brif s.3)." },
  { t: "Ya da hiç başvurmaz", d: "Sayfadan çıkar, günler sonra mağazaya gelir. Eşleştirilecek kayıt bile yoktur (e-postadaki istek)." },
  { t: "Satış Nebim'e düşer, bağsız", d: "İki durumda da satış “dijitalden gelmedi” sayılır; reklamın katkısı eksik görünür." },
  { t: "İki köprü", d: "Senaryo A, var olan alanlarla farklı numarayı yakalar. Senaryo B, başvurudan kasaya bir kod taşır. Aynı kod altyapısı 2. dalgada form doldurmayana da açılır." },
];

function Story() {
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset["i"]))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const Y = 120;
  const X = { ad: 60, page: 200, app: 370, sale: 550 };
  const LOW = 255;
  const bypass = `M${X.page} ${Y} C ${X.page + 40} ${LOW}, ${X.page + 120} ${LOW}, ${X.app} ${LOW} S ${X.sale - 30} ${LOW - 10}, ${X.sale} ${Y}`;
  const pos: [number, number][] = [[X.ad, Y], [X.page, Y], [X.app, Y], [X.app, LOW], [X.sale, Y], [X.sale, Y]];
  const [px, py] = pos[step] ?? pos[0]!;
  const bridge = step === 5;
  const broken = step >= 2 && step <= 4;
  const dotColor = step === 2 || step === 3 ? "#E5484D" : step === 4 ? C.faint : C.accent;
  const dim = "rgba(246,244,238,0.18)";
  const lit = (on: boolean) => ({ stroke: on ? C.accent : dim, transition: `stroke .6s ${EASE}` });
  const nodes: [keyof typeof X, string, boolean][] = [
    ["ad", "Reklam", true],
    ["page", "Sayfa", step >= 1],
    ["app", "Başvuru", step >= 2 && step !== 3],
    ["sale", "Satış", step >= 4],
  ];
  const Cut = ({ x, y, show, label }: { x: number; y: number; show: boolean; label: string }) => (
    <g style={{ opacity: show ? 1 : 0, transition: "opacity .5s" }}>
      <path d={`M${x - 10} ${y - 16} L${x - 2} ${y + 16} M${x + 4} ${y - 16} L${x + 12} ${y + 16}`} stroke="#E5484D" strokeWidth="4" strokeLinecap="round" />
      <text x={x} y={y - 26} textAnchor="middle" fontSize="13" fontWeight="700" fill="#E5484D">{label}</text>
    </g>
  );
  const Bridge = ({ d, label, x, y }: { d: string; label: string; x: number; y: number }) => (
    <g>
      <path d={d} pathLength={1} fill="none" stroke={C.accent} strokeWidth="6" strokeLinecap="round" strokeDasharray="1" style={{ strokeDashoffset: bridge ? 0 : 1, transition: `stroke-dashoffset 1.1s ${EASE}` }} />
      <g style={{ opacity: bridge ? 1 : 0, transition: `opacity .6s ${EASE} .6s` }}>
        <rect x={x - 62} y={y - 15} width="124" height="28" rx="14" fill={C.accent} />
        <text x={x} y={y + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{label}</text>
      </g>
    </g>
  );

  return (
    <section id="hikaye" style={{ background: C.ink, color: C.bg }}>
      <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="sticky top-0 z-10 -mx-5 px-5 py-4 lg:mx-0 lg:h-screen lg:px-0 lg:py-0" style={{ background: C.ink }}>
          <div className="flex h-full items-center">
            <svg viewBox="0 0 610 330" className="h-auto w-full" role="img" aria-label="Reklamdan satışa iki kopma noktası">
              <line x1={X.ad} y1={Y} x2={X.page} y2={Y} strokeWidth="4" style={lit(step >= 1)} />
              <line x1={X.page} y1={Y} x2={X.app} y2={Y} strokeWidth="4" style={lit(step >= 2 && step !== 3)} />
              <line x1={X.app} y1={Y} x2={X.sale} y2={Y} strokeWidth="4" stroke={dim} strokeDasharray="3 9" />
              <path d={bypass} fill="none" strokeWidth="4" strokeDasharray="3 9" stroke={dim} style={{ opacity: step >= 3 ? 1 : 0, transition: "opacity .6s" }} />
              <Cut x={(X.app + X.sale) / 2} y={Y} show={broken && step !== 3} label="farklı numara" />
              <Cut x={X.app + 95} y={LOW - 18} show={step >= 3 && step <= 4} label="başvuru yok" />
              <Bridge d={`M${X.app} ${Y} L${X.sale} ${Y}`} label="Senaryo A · Senaryo B" x={(X.app + X.sale) / 2} y={Y - 30} />
              <Bridge d={bypass} label="2. dalga: DM / sayfa kodu" x={X.app + 20} y={LOW + 30} />
              {nodes.map(([k, n, on]) => (
                <g key={k}>
                  <circle cx={X[k]} cy={Y} r="24" fill={C.ink} strokeWidth="3" style={{ stroke: on ? C.bg : dim, transition: "stroke .6s" }} />
                  <text x={X[k]} y={Y + 52} textAnchor="middle" fontSize="17" fontWeight="700" fill={C.bg} style={{ opacity: on ? 1 : 0.35, transition: "opacity .6s" }}>{n}</text>
                </g>
              ))}
              <g style={{ transform: `translate(${px}px, ${py}px)`, transition: `transform .9s ${EASE}` }}>
                <circle r="26" fill={dotColor} opacity="0.2" style={{ transition: "fill .6s" }} />
                <circle r="12" fill={dotColor} style={{ transition: "fill .6s" }} />
              </g>
              <text x={X.sale} y={Y - 40} textAnchor="middle" fontSize="14" fontWeight="700" fill={bridge ? C.accent : C.faint} style={{ opacity: step >= 4 && !bridge ? 1 : 0, transition: "all .6s" }}>
                bağlantısız satış
              </text>
            </svg>
          </div>
        </div>
        <div>
          {STORY.map((s, i) => (
            <div
              key={s.t}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              data-slide
              className="flex min-h-[85vh] flex-col justify-center lg:min-h-screen"
              style={{ opacity: step === i ? 1 : 0.25, transition: `opacity .5s ${EASE}` }}
            >
              <span className="text-sm font-bold" style={{ color: i === 2 || i === 3 ? "#E5484D" : C.accent }}>
                {String(i + 1).padStart(2, "0")}
                {i === 2 ? " · Kopuş 1" : i === 3 ? " · Kopuş 2" : ""}
              </span>
              <h3 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl" style={display}>{s.t}</h3>
              <p className="mt-3 text-lg opacity-75">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Circular journey ---------- */

const RING = { cx: 300, cy: 300, r: 210 };
const RN = STAGES.length - 1; // stages on the ring (1..RN)
/** Stage 0 (taban) sits in the centre; stages 1..RN go clockwise from the top. */
function stagePoint(n: number, r = RING.r) {
  if (n === 0) return { x: RING.cx, y: RING.cy, a: 0 };
  const a = -Math.PI / 2 + ((n - 1) * 2 * Math.PI) / RN;
  return { x: RING.cx + Math.cos(a) * r, y: RING.cy + Math.sin(a) * r, a };
}

function segmentPath(from: number, to: number) {
  const p = stagePoint(from);
  const q = stagePoint(to);
  if (from === to) {
    const k = 0.3;
    const x1 = RING.cx + Math.cos(p.a - k) * (RING.r + 95);
    const y1 = RING.cy + Math.sin(p.a - k) * (RING.r + 95);
    const x2 = RING.cx + Math.cos(p.a + k) * (RING.r + 95);
    const y2 = RING.cy + Math.sin(p.a + k) * (RING.r + 95);
    return `M${p.x} ${p.y} C${x1} ${y1} ${x2} ${y2} ${p.x} ${p.y}`;
  }
  if (from === 0 || to === 0) return `M${p.x} ${p.y} L${q.x} ${q.y}`;
  const fwd = (to - from + RN) % RN;
  if (fwd === 1) return `M${p.x} ${p.y} A${RING.r} ${RING.r} 0 0 1 ${q.x} ${q.y}`;
  const back = fwd > RN / 2;
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const t = back ? 0.75 : 0.35;
  const cx = mx + (RING.cx - mx) * t;
  const cy = my + (RING.cy - my) * t;
  return `M${p.x} ${p.y} Q${cx} ${cy} ${q.x} ${q.y}`;
}

const SHORT: Record<number, string> = Object.fromEntries(STAGES.map((s) => [s.n, s.short]));

function Journey() {
  const [id, setId] = useState(PERSONAS[1]!.id);
  const p = PERSONAS.find((x) => x.id === id) ?? PERSONAS[0]!;
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const seg = 0.5;
  const visits: Record<number, number> = {};
  const badges = p.steps.map(([s], i) => {
    const k = visits[s] ?? 0;
    visits[s] = k + 1;
    const pt = s === 0 ? { x: RING.cx + 26 + k * 26, y: RING.cy - 30 } : stagePoint(s, RING.r - 50 - k * 25);
    return { i, x: pt.x, y: pt.y };
  });
  const ok = p.phoneOnly === "kurulur";
  return (
    <Band id="yolculuk" kicker={<Kick goal={1} text="Müşteri yolculuğu" page="s.3" />} title="Yolculuk bir döngü: satış tek ziyarette gelmez, satıştan sonra da bitmez.">
      <div ref={ref} className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
        <svg viewBox="-30 -30 660 660" className="mx-auto h-auto w-full max-w-[500px]" style={{ maxHeight: "60vh" }} role="img" aria-label={`${p.name} yolculuğu`}>
          <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke={C.line} strokeWidth="10" />
          {STAGES.filter((s) => s.n > 0).map((s) => {
            const m = stagePoint(s.n + 0.5);
            const a = m.a + Math.PI / 2;
            return <path key={`ar${s.n}`} d="M-5 -6 L4 0 L-5 6" transform={`translate(${m.x} ${m.y}) rotate(${(a * 180) / Math.PI})`} fill="none" stroke={C.faint} strokeWidth="2.5" />;
          })}
          <g key={p.id}>
            {p.steps.slice(1).map(([s], i) => (
              <path
                key={i}
                d={segmentPath(p.steps[i]![0], s)}
                pathLength={1}
                fill="none"
                stroke={p.color}
                strokeWidth="4"
                strokeLinecap="round"
                className="cdraw"
                style={{ animationDelay: `${i * seg * 1000}ms`, animationPlayState: seen ? "running" : "paused" }}
              />
            ))}
          </g>
          {STAGES.map((s) => {
            const pt = stagePoint(s.n);
            const on = p.steps.some(([x]) => x === s.n);
            const lab = stagePoint(s.n, RING.r + 60);
            return (
              <g key={s.n}>
                <circle cx={pt.x} cy={pt.y} r={s.n === 0 ? 40 : 28} fill={on ? "#fff" : C.bg} stroke={on ? C.ink : C.faint} strokeWidth="3" style={{ transition: "all .4s" }} />
                {s.n === 0 ? (
                  <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={on ? C.ink : C.faint}>Taban</text>
                ) : (
                  <text x={lab.x} y={lab.y + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill={on ? C.ink : C.faint}>{s.short}</text>
                )}
              </g>
            );
          })}
          <g key={`b${p.id}`}>
            {badges.map((b) => (
              <g key={b.i} className="cfade" style={{ animationDelay: `${b.i * seg * 1000}ms`, animationPlayState: seen ? "running" : "paused" }}>
                <circle cx={b.x} cy={b.y} r="12" fill={p.color} />
                <text x={b.x} y={b.y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{b.i + 1}</text>
              </g>
            ))}
          </g>
        </svg>

        <div>
          <div className="flex flex-wrap gap-2">
            {PERSONAS.map((x) => (
              <button
                key={x.id}
                onClick={() => setId(x.id)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold transition-colors"
                style={x.id === id ? { background: C.ink, color: "#fff" } : { background: "rgba(27,31,59,0.06)" }}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: x.color }}>
                  {x.name.charAt(0)}
                </span>
                {x.name.split(",")[0]}
              </button>
            ))}
          </div>
          <div key={p.id} className="cfade mt-5">
            <p className="text-2xl font-extrabold" style={display}>
              {p.name} <span style={{ color: C.muted }}>· {p.product}</span>
            </p>
            <ol className="mt-3 space-y-1.5">
              {p.steps.map(([s, day, text], i) => (
                <li key={i} className="cfade flex items-baseline gap-3" style={{ animationDelay: `${i * seg * 1000}ms`, animationPlayState: seen ? "running" : "paused" }}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: p.color }}>{i + 1}</span>
                  <span className="w-14 shrink-0 text-sm font-semibold" style={{ color: C.muted }}>{day}</span>
                  <span>{text} <span className="text-sm" style={{ color: C.faint }}>· {SHORT[s]}</span></span>
                </li>
              ))}
            </ol>
            <div className="mt-4 space-y-2 text-sm">
              <p className="rounded-xl px-3 py-2" style={ok ? { background: "#E6F4F1", color: C.teal } : { background: "#FDECEC", color: C.red }}>
                <b>Yalnız telefonla eşleştirmede bağ {p.phoneOnly}.</b> {p.why}.
              </p>
              <p className="rounded-xl px-3 py-2" style={{ background: "rgba(27,31,59,0.06)" }}>
                <b>Yakalayan:</b> {p.fix}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 3. Decision matrix + preference (brief s.7) ---------- */

function Matrix() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <Band id="karar" tone="dark" kicker={<Kick goal={1} text="Karar matrisi" page="s.7" />} title="İki teknik senaryo yan yana. Tercihimiz: B ana yol, A arka plan.">
      <div ref={ref} className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="overflow-hidden rounded-2xl" style={{ background: C.ink2 }}>
          <div className="grid grid-cols-[0.8fr_1fr_1fr] gap-x-4 px-5 py-3 text-sm font-bold">
            <span />
            <span>A · Telefon dışı eşleştirme</span>
            <span style={{ color: C.accent }}>B · Kişisel kod</span>
          </div>
          {MATRIX_ROWS.map(([l, a, b], i) => (
            <div key={l} className="grid grid-cols-[0.8fr_1fr_1fr] gap-x-4 border-t px-5 py-2.5 text-sm" style={{ borderColor: "rgba(255,255,255,0.08)", ...stg(seen, i) }}>
              <span className="font-semibold opacity-60">{l}</span>
              <span className="opacity-90">{a}</span>
              <span className="opacity-90">{b}</span>
            </div>
          ))}
        </div>
        <div>
          <Label dark>Beş kriter · nitel taslak, 1–5</Label>
          <div className="mt-3 space-y-2.5">
            {CRITERIA.map((c, i) => (
              <div key={c} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm">
                <span className="font-semibold">{c}</span>
                <div className="space-y-1">
                  {(["A", "B"] as const).map((k) => {
                    const v = MATRIX_SCORES[k][i] ?? 0;
                    return (
                      <div key={k} className="flex items-center gap-2">
                        <span className="w-3 text-xs font-bold opacity-60">{k}</span>
                        <span className="h-2 flex-1 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                          <span
                            className="block h-2 rounded-full"
                            style={{ width: seen ? `${v * 20}%` : 0, background: k === "B" ? C.accent : C.faint, transition: `width .9s ${EASE} ${i * 90}ms` }}
                          />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-2xl p-4 text-sm" style={{ background: C.bg, color: C.ink }}>
            <p className="font-bold">Öneri</p>
            <p className="mt-1">
              <b style={{ color: C.accent }}>B</b> ölçümün ana yolu: kod kasada doğrulanınca eşleşme kesin. <b>A</b> arka planda çalışır: kodu kullanmayan satışları da kurallarla yakalar.
              Pilotta her senaryonun iki varyantı birbirine karşı test edilir: A1–A2, B1–B2. Form doldurmayanlar 2. dalgada.
            </p>
            <p className="mt-2 text-xs" style={{ color: C.muted }}>Puanlar teknik teyitten (s.14) sonra güncellenir.</p>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 3b. Simulation (brief s.2, s.13, s.14: sample data, not a real result) ---------- */

function Slider({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint: string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm font-semibold">
        {label}
        <span className="text-lg font-extrabold" style={{ ...display, color: C.accent }}>%{value}</span>
      </span>
      <input type="range" min={0} max={100} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full" style={{ accentColor: C.accent }} />
      <span className="text-xs" style={{ color: C.muted }}>{hint}</span>
    </label>
  );
}

function Simulation() {
  const [diff, setDiff] = useState(30);
  const [rescue, setRescue] = useState(50);
  const [code, setCode] = useState(60);
  const N = 100;
  const d = diff / 100;
  const r = rescue / 100;
  const k = code / 100;
  const phone = N * (1 - d);
  const aRule = N * (1 - d) + N * d * r;
  const bPlusA = N * k + N * (1 - k) * ((1 - d) + d * r);
  const rows: [string, number, string][] = [
    ["Yalnız telefon (bugünkü anahtar)", phone, C.faint],
    ["A2 · arka plan kural seti", aRule, C.ink],
    ["B kodu + A arka planda", bPlusA, C.accent],
  ];
  const fmt = (v: number) => Math.round(v);
  return (
    <Band id="simulasyon" kicker={<Kick goal={1} text="Örnek veriyle simülasyon" page="s.13–14" />} title="100 kurgusal satış: hangi yöntem kaçını başvuruya bağlar?">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div className="space-y-5">
          <Slider label="Kasada farklı numara veren" value={diff} onChange={setDiff} hint="Brifin kopma noktası: eksik ya da farklı numara" />
          <Slider label="A'nın ikinci alanla bulduğu" value={rescue} onChange={setRescue} hint="Farklı numaralılardan ikinci bir alanla bulunan" />
          <Slider label="Kasada okunan kod" value={code} onChange={setCode} hint="Okunmayanlar A kurallarına kalır" />
        </div>
        <div>
          <div className="space-y-4">
            {rows.map(([l, v, c]) => (
              <div key={l}>
                <div className="flex items-baseline justify-between text-sm font-semibold">
                  <span>{l}</span>
                  <span className="text-2xl font-extrabold" style={{ ...display, color: c === C.faint ? C.muted : c }}>{fmt(v)}</span>
                </div>
                <div className="mt-1 h-4 rounded-full" style={{ background: "rgba(27,31,59,0.07)" }}>
                  <div className="h-4 rounded-full" style={{ width: `${v}%`, background: c, transition: `width .5s ${EASE}` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <p className="rounded-xl p-3" style={{ background: "#FDECEC", color: C.red }}>
              <b>Gerçek sonuç değildir.</b> Değerler varsayım; veri doğrulanınca yeniden hesaplanır.
            </p>
            <p className="rounded-xl p-3" style={{ background: "rgba(27,31,59,0.06)" }}>
              Yalnız kapsamı gösterir; doğruluk denetimle ölçülür. Form doldurmayanlar bu 100'ün dışında.
            </p>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 4. Scenario sheets (brief s.13 headings) ---------- */

type Part = "problem" | "akis" | "vaka" | "ab" | "kpi" | "risk" | "karar";
const PARTS: [Part, string][] = [
  ["problem", "Problem / hipotez"],
  ["akis", "Veri akışı"],
  ["vaka", "Örnek vakalar"],
  ["ab", "A/B tasarımı"],
  ["kpi", "KPI"],
  ["risk", "Risk / KVKK"],
  ["karar", "Karar önerisi"],
];

function Sheets() {
  const [open, setOpen] = useState("A1");
  const [part, setPart] = useState<Part>("problem");
  const s = SHEETS.find((x) => x.id === open) ?? SHEETS[0]!;
  return (
    <Band id="senaryolar" tone="dark" kicker={<Kick goal={1} text="Senaryolar ve varyantlar" page="s.5–6, s.13" />} title="Brifin iki senaryosu, her birine iki varyant. Varyantlar birbirine karşı test edilir.">
      <div className="grid gap-3 lg:grid-cols-2">
        {SCENARIOS.map((sc) => (
          <div key={sc.id}>
            <p className="text-sm font-bold">
              <span style={{ color: C.accent }}>Senaryo {sc.id}</span> · {sc.name}
              <span className="ml-2 font-normal opacity-60">{sc.brief}</span>
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SHEETS.filter((x) => x.group === sc.id).map((x) => {
                const on = x.id === open;
                return (
                  <button key={x.id} onClick={() => setOpen(x.id)} className="rounded-xl p-3 text-left transition-colors" style={{ background: on ? C.accent : C.ink2 }}>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold" style={display}>{x.id}</span>
                      <span className="text-sm font-bold leading-tight">{x.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs opacity-70">{x.gap}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <Tabs dark items={PARTS} value={part} onChange={setPart} />
      </div>
      <div key={`${s.id}-${part}`} className="cfade mt-3 min-h-[13.5rem] rounded-2xl p-5 sm:p-6" style={{ background: C.bg, color: C.ink }}>
        <SheetPart s={s} part={part} />
      </div>
      <p className="mt-3 text-sm opacity-70">
        <b style={{ color: C.accent }}>{EXTENSION.title}:</b> {EXTENSION.text}
      </p>
    </Band>
  );
}

function SheetPart({ s, part }: { s: (typeof SHEETS)[number]; part: Part }) {
  if (part === "problem")
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <Label>Hangi sorunu çözüyor</Label>
          <p className="mt-2 text-lg leading-snug">{s.problem}</p>
        </div>
        <div>
          <Label>Başarı varsayımı</Label>
          <p className="mt-2 text-lg leading-snug">{s.hypothesis}</p>
        </div>
      </div>
    );
  if (part === "akis")
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {s.flow.map((f, i) => (
            <span key={f} className="flex items-center gap-2">
              <span className="rounded-lg px-3 py-1.5 text-sm font-semibold" style={{ background: i === s.flow.length - 1 ? C.accent : C.ink, color: "#fff" }}>{f}</span>
              {i < s.flow.length - 1 ? <span style={{ color: C.faint }}>→</span> : null}
            </span>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Gerekli alanlar</Label>
            <div className="mt-2 flex flex-wrap gap-1.5">{s.fields.map((f) => <Chip key={f} tone="soft"><span className="font-mono text-[13px]">{f}</span></Chip>)}</div>
          </div>
          <div>
            <Label>Sistemler</Label>
            <div className="mt-2 flex flex-wrap gap-1.5">{s.systems.map((f) => <Chip key={f}>{f}</Chip>)}</div>
          </div>
        </div>
      </div>
    );
  if (part === "vaka")
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {s.cases.map(([l, t], i) => (
          <div key={l} className="rounded-xl border p-3" style={{ borderColor: C.line, background: C.white }}>
            <p className="text-sm font-bold" style={{ color: [C.teal, C.muted, C.ink, C.red][i] }}>{l}</p>
            <p className="mt-1 text-sm leading-snug">{t}</p>
          </div>
        ))}
      </div>
    );
  if (part === "ab") {
    const sc = SCENARIOS.find((x) => x.id === s.group)!;
    const t = sc.test;
    const rows: [string, string][] = [
      ["Bölme birimi", t.unit],
      ["Doğru cevap / sonuç kaynağı", t.truth],
      ["Birincil metrik", t.primary],
      ["Koruyucu metrik", t.guard],
      ["Gereken hacim", t.volume],
      ["Neden bu tasarım", t.why],
    ];
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <Chip tone="accent">Senaryo {sc.id} testi · {t.kind}</Chip>
          <div className="mt-3 space-y-2">
            <div className="flex gap-3 rounded-xl border p-2.5" style={{ borderColor: C.line, background: C.white }}>
              <span className="w-7 shrink-0 text-lg font-extrabold leading-none" style={{ ...display, color: C.muted }}>K</span>
              <p className="text-sm"><b>Kontrol.</b> {t.control}</p>
            </div>
            {t.arms.map(([id, text]) => {
              const me = id === s.id;
              return (
                <div key={id} className="flex gap-3 rounded-xl p-2.5" style={me ? { background: C.ink, color: C.bg } : { background: C.white, border: `1px solid ${C.line}` }}>
                  <span className="w-7 shrink-0 text-lg font-extrabold leading-none" style={{ ...display, color: me ? C.accent : C.ink }}>{id}</span>
                  <p className="text-sm">{text}</p>
                </div>
              );
            })}
          </div>
        </div>
        <dl className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
          {rows.map(([l, v], i) => (
            <div key={l} className={i === 0 || i === rows.length - 1 ? "sm:col-span-2" : undefined}>
              <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>{l}</dt>
              <dd className="mt-0.5 text-sm leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }
  if (part === "kpi")
    return (
      <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <Label>{s.kpi.name}</Label>
          <div className="mt-3 inline-flex flex-col items-center text-center">
            <span className="px-3 text-lg font-bold">{s.kpi.num}</span>
            <span className="my-1 h-0.5 w-full" style={{ background: C.ink }} />
            <span className="px-3 text-lg font-bold" style={{ color: C.muted }}>{s.kpi.den}</span>
          </div>
        </div>
        <div className="space-y-2">
          <p><b>Veri kaynağı:</b> {s.kpi.src}</p>
          <p><b>Örnek yorum:</b> {s.kpi.read}</p>
        </div>
      </div>
    );
  if (part === "risk")
    return (
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <p className="text-lg leading-snug">{s.risk}</p>
        <div>
          <Label>Ortak KVKK kontrolleri</Label>
          <div className="mt-2 flex flex-wrap gap-1.5">{KVKK_CONTROLS.map((k) => <Chip key={k} tone="teal">{k}</Chip>)}</div>
        </div>
      </div>
    );
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <Label>Pilot önerisi</Label>
        <p className="mt-2 text-lg font-semibold leading-snug">{s.decision}</p>
        <p className="mt-3 text-sm"><b>Teknik bağımlılık:</b> {s.systems.join(", ")}</p>
      </div>
      <div className="space-y-3 text-sm">
        <p><b>Başarı eşiği:</b> {s.kpi.name} için eşik, pilot öncesi ekip ve ilgili departmanlarla birlikte belirlenir (brif s.15).</p>
        <p><b>Alternatif plan:</b> {ALT_PLAN[s.id]}</p>
      </div>
    </div>
  );
}

/* ---------- 5. How it works: A rules, exceptions graph, B code lifecycle ---------- */

function Mechanics() {
  const [v, setV] = useState<"kural" | "kod" | "graf">("kural");
  return (
    <Band id="isleyis" tone="white" kicker={<Kick goal={1} text="İşleyiş" page="s.5–6, s.16" />} title="Kurallar, istisnalar ve kodun üretimden iptale yolculuğu">
      <Tabs items={[["kural", "A2 · Eşleştirme kuralları"], ["kod", "B · Kodun yaşam döngüsü"], ["graf", "A · Neden tek alan yetmez"]]} value={v} onChange={setV} />
      <div key={v} className="cfade mt-6">{v === "kural" ? <RulesView /> : v === "kod" ? <CodeView /> : <Graph />}</div>
    </Band>
  );
}

function RulesView() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <Label>Öncelik sırası · ilk tutan kural kazanır</Label>
        <div className="mt-3 overflow-hidden rounded-2xl border" style={{ borderColor: C.line }}>
          {RULES.map(([o, k, lvl, act]) => (
            <div key={o} className="grid grid-cols-[2rem_1.3fr_5rem_1.3fr] items-center gap-3 border-b px-4 py-2.5 text-sm last:border-b-0" style={{ borderColor: C.line }}>
              <span className="text-lg font-extrabold" style={{ ...display, color: C.accent }}>{o}</span>
              <span className="font-semibold">{k}</span>
              <Chip tone={lvl === "Kesin" ? "teal" : "red"}>{lvl}</Chip>
              <span style={{ color: C.muted }}>{act}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm" style={{ color: C.muted }}>
          Alanlar karşılaştırmadan önce normalize edilir: telefon tek biçime, e-posta küçük harfe, ad soyad Türkçe karakter eşlemesiyle.
        </p>
      </div>
      <div>
        <Label>İstisnalar</Label>
        <ul className="mt-3 space-y-2">
          {EXCEPTIONS.map((e) => (
            <li key={e} className="flex gap-3 rounded-xl p-3 text-sm" style={{ background: C.bg }}>
              <span style={{ color: C.accent }}>●</span>
              {e}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm"><b>Bağımlılık:</b> T-Soft, CRM ve Nebim'de başvuru ID ile CRM ID alanının okunabilmesi (teknik teyit).</p>
      </div>
    </div>
  );
}

function CodeView() {
  const [ref, seen] = useInView<HTMLOListElement>(0.2);
  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="shrink-0 whitespace-nowrap rounded-xl px-5 py-3 font-mono text-2xl font-bold tracking-widest text-white" style={{ background: C.accent }}>F-3XW8Q1</div>
        <p className="text-sm" style={{ color: C.muted }}>Ön ek kaynağı söyler (F form, S sayfa, D DM, Q mağaza QR). Son karakter kontrol karakteri. Kodun indirim sağlaması gerekmez; amaç güvenli satış referansıdır.</p>
      </div>
      <ol ref={ref} className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CODE_STEPS.map(([t, d], i) => {
          const last = i === CODE_STEPS.length - 1;
          return (
            <li key={t} className="relative rounded-xl p-3" style={{ background: last ? "#FDECEC" : C.bg, ...stg(seen, i, 110) }}>
              <span className="text-xs font-bold" style={{ color: last ? C.red : C.accent }}>{i + 1}</span>
              <p className="font-bold">{t}</p>
              <p className="mt-1 text-sm leading-snug" style={{ color: C.muted }}>{d}</p>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <Label>Kontroller</Label>
          <div className="mt-2 flex flex-wrap gap-1.5">{CODE_CONTROLS.map((c) => <Chip key={c} tone="teal">{c}</Chip>)}</div>
        </div>
        <div>
          <Label>Operasyonel sorular</Label>
          <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {CODE_QA.map(([q, a]) => (
              <div key={q}>
                <dt className="font-bold">{q}</dt>
                <dd style={{ color: C.muted }}>{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Graph() {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const N = {
    dev: { x: 110, y: 110, t: "Cihaz" },
    ig: { x: 110, y: 270, t: "Instagram" },
    t1: { x: 270, y: 190, t: "Telefon 1" },
    lead: { x: 270, y: 330, t: "Başvuru" },
    adr: { x: 450, y: 80, t: "Adres+soyad" },
    t2: { x: 630, y: 190, t: "Telefon 2" },
    mail: { x: 790, y: 110, t: "E-posta" },
    code: { x: 630, y: 330, t: "Kod" },
    sale: { x: 790, y: 270, t: "Satış" },
  } as const;
  type K = keyof typeof N;
  const E: [K, K, boolean][] = [
    ["dev", "ig", true], ["dev", "t1", true], ["t1", "lead", true], ["lead", "code", true],
    ["code", "sale", true], ["t2", "sale", true], ["mail", "sale", true], ["t1", "adr", false], ["adr", "t2", false],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr] lg:items-center">
      <div ref={ref} className="overflow-x-auto">
        <svg viewBox="0 0 900 400" className="h-auto w-full min-w-[560px]" style={{ maxHeight: "46vh" }} role="img" aria-label="Kimlik grafiği örneği">
          <g style={{ opacity: seen ? 1 : 0, transition: `opacity 1s ${EASE}` }}>
            <ellipse cx="190" cy="215" rx="160" ry="170" fill={`${C.teal}14`} />
            <ellipse cx="710" cy="215" rx="160" ry="170" fill="#3D6BFF14" />
          </g>
          <text x="190" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill={C.teal}>Burak · başvurdu</text>
          <text x="710" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill="#3D6BFF">Elif · satın aldı</text>
          {E.map(([a, b, sure], i) =>
            sure ? (
              <path
                key={`${a}-${b}`}
                d={`M${N[a].x} ${N[a].y} L${N[b].x} ${N[b].y}`}
                pathLength={1}
                stroke={C.ink}
                strokeWidth="2.5"
                strokeDasharray="1"
                style={{ strokeDashoffset: seen ? 0 : 1, transition: `stroke-dashoffset .7s ${EASE} ${700 + i * 160}ms` }}
              />
            ) : (
              <line
                key={`${a}-${b}`}
                x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y}
                stroke={C.accent}
                strokeWidth="3"
                strokeDasharray="8 7"
                style={{ opacity: seen ? 1 : 0, transition: `opacity .8s ${EASE} ${1900 + i * 150}ms` }}
              />
            ),
          )}
          {(Object.keys(N) as K[]).map((k, i) => {
            const hot = k === "sale";
            return (
              <g
                key={k}
                style={{
                  opacity: seen ? 1 : 0,
                  transform: seen ? "scale(1)" : "scale(0.4)",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  transition: `all .55s ${EASE} ${i * 70}ms`,
                }}
              >
                <circle cx={N[k].x} cy={N[k].y} r="36" fill={hot ? C.accent : "#fff"} stroke={C.ink} strokeWidth="2.5" />
                <text x={N[k].x} y={N[k].y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={hot ? "#fff" : C.ink}>{N[k].t}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="space-y-3">
        <p><b>Düz çizgi:</b> kesin bağ. Kişiyi yalnız bunlar oluşturur. Burak'ın kodu Elif'in satışında okununca satış başvuruya bağlanır.</p>
        <p><b style={{ color: C.accent }}>Kesikli çizgi:</b> olası bağ (ortak adres, soyad). Haneyi gösterir, satış atfına girmez, ayrı raporlanır.</p>
        <p><b>Koruma:</b> üç kişiden fazlasında görünen telefon anahtar olmaz; büyük kümeler denetime düşer.</p>
      </div>
    </div>
  );
}

/* ---------- 6. Demographics (Hedef 2) ---------- */

function Demographics() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const ages = ["18–24", "25–34", "35–44", "45–54", "55–64", "65+"];
  const meta = [0.55, 1, 0.7, 0.45, 0.3, 0.15];
  const store = [0.2, 0.55, 0.9, 1, 0.6, 0.4];
  const X = (i: number) => 46 + i * 88;
  const Y = (v: number) => 200 - v * 150;
  const curve = (vals: number[]) =>
    vals.reduce((d, v, i) => {
      if (i === 0) return `M${X(0)} ${Y(v)}`;
      const px = X(i - 1);
      const py = Y(vals[i - 1]!);
      const cx = (px + X(i)) / 2;
      return `${d} C${cx} ${py} ${cx} ${Y(v)} ${X(i)} ${Y(v)}`;
    }, "");
  const Line = ({ vals, color, delay, label, peak }: { vals: number[]; color: string; delay: number; label: string; peak: number }) => (
    <g>
      <path d={`${curve(vals)} L${X(5)} 200 L${X(0)} 200 Z`} fill={color} style={{ opacity: seen ? 0.16 : 0, transition: `opacity 1s ${EASE} ${delay + 500}ms` }} />
      <path d={curve(vals)} pathLength={1} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray="1" style={{ strokeDashoffset: seen ? 0 : 1, transition: `stroke-dashoffset 1.4s ${EASE} ${delay}ms` }} />
      <g style={{ opacity: seen ? 1 : 0, transition: `opacity .6s ${EASE} ${delay + 1200}ms` }}>
        <circle cx={X(peak)} cy={Y(1)} r="7" fill={color} />
        <text x={X(peak)} y={Y(1) - 16} textAnchor="middle" fontSize="15" fontWeight="800" fill={color}>{label}</text>
      </g>
    </g>
  );
  return (
    <Band id="demografi" tone="dark" kicker={<Kick goal={2} text="Demografi" page="s.8–10, s.17" />} title="Reklamı gören genç ve erkek, mağazadan alan orta yaş ve kadın.">
      <div ref={ref} className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
        <div>
          <svg viewBox="0 0 540 240" className="h-auto w-full" role="img" aria-label="Yaş dağılımı: Meta ile mağaza karşılaştırması, temsili">
            {ages.map((a, i) => (
              <g key={a}>
                <line x1={X(i)} y1="50" x2={X(i)} y2="200" stroke="rgba(255,255,255,0.07)" />
                <text x={X(i)} y="224" textAnchor="middle" fontSize="13" fill={C.faint}>{a}</text>
              </g>
            ))}
            <line x1="30" y1="200" x2="510" y2="200" stroke="rgba(255,255,255,0.2)" />
            {Line({ vals: meta, color: "#6B8CFF", delay: 0, label: "Meta gösterimi", peak: 1 })}
            {Line({ vals: store, color: C.accent, delay: 500, label: "Mağaza müşterisi", peak: 3 })}
          </svg>
          <p className="mt-1 text-xs opacity-50">Temsili eğri: yalnız yönü gösterir. [Sansürlendi] rakamları burada yayımlanmaz.</p>
        </div>
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl" style={{ background: C.ink2 }}>
            <div className="grid grid-cols-[1fr_1fr_1fr] gap-2 px-4 py-2 text-xs font-bold opacity-70">
              <span />
              <span style={{ color: "#6B8CFF" }}>Meta</span>
              <span style={{ color: C.accent }}>Mağaza</span>
            </div>
            {DEMO_ROWS.map(([l, m, st], i) => (
              <div key={l} className="grid grid-cols-[1fr_1fr_1fr] gap-2 border-t px-4 py-2 text-sm" style={{ borderColor: "rgba(255,255,255,0.08)", ...stg(seen, i) }}>
                <span className="opacity-60">{l}</span>
                <span className="font-semibold">{m}</span>
                <span className="font-semibold">{st}</span>
              </div>
            ))}
          </div>
          <div>
            <Label dark>Teste dönüşür</Label>
            <ul className="mt-2 space-y-1.5">
              {DEMO_TO_TESTS.map(([o, t]) => (
                <li key={o} className="text-sm">
                  <b>{o}</b> <span style={{ color: C.accent }}>→</span> <span className="opacity-85">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="space-y-1 rounded-2xl p-4 text-sm" style={{ background: "rgba(229,72,77,0.14)" }}>
            {DEMO_WARNINGS.map((w) => <li key={w}><span style={{ color: "#FF8A80" }}>!</span> {w}</li>)}
          </ul>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 6b. Gender gap (Hedef 2) ---------- */

function GenderGap() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const [id, setId] = useState(GAP_CAUSES[3]!.id);
  const c = GAP_CAUSES.find((x) => x.id === id) ?? GAP_CAUSES[0]!;
  const W = "#E0598B";
  const M = "#3D6BFF";
  const Bar = ({ label, men, delay }: { label: string; men: number; delay: number }) => (
    <div>
      <p className="text-sm font-bold">{label}</p>
      <div className="mt-1.5 flex h-9 overflow-hidden rounded-xl" style={{ background: C.bg }}>
        <div className="flex items-center justify-start pl-3 text-xs font-bold text-white" style={{ width: seen ? `${men}%` : "50%", background: M, transition: `width 1.2s ${EASE} ${delay}ms` }}>Erkek</div>
        <div className="flex flex-1 items-center justify-end pr-3 text-xs font-bold text-white" style={{ background: W }}>Kadın</div>
      </div>
    </div>
  );
  return (
    <Band id="cinsiyet" tone="white" kicker={<Kick goal={2} text="Cinsiyet farkı" page="s.8–10" />} title="Kampanyayı kadına çevirmeden önce: fark nereden geliyor?">
      <div ref={ref} className="grid gap-8 lg:grid-cols-[0.9fr_1.3fr]">
        <div>
          <div className="space-y-4">
            <Bar label="Meta reklam gösterimi" men={66} delay={0} />
            <Bar label="Mağaza müşterisi" men={34} delay={300} />
          </div>
          <p className="mt-2 text-xs" style={{ color: C.muted }}>Temsili çizim: yalnız yönü gösterir, gerçek oranlar paylaşılmıyor.</p>
          <div className="mt-6 rounded-2xl p-4" style={{ background: C.bg }}>
            <p className="text-sm font-bold">Kolay cevap: “Kadınlara yönelik kampanya yapalım.”</p>
            <p className="mt-1 text-sm" style={{ color: C.muted }}>
              Fark hedeflemeden değil de ölçümden ya da haneden geliyorsa bu kampanya satışı artırmaz. Sıra: önce veri ve hane kontrol edilir, kampanya ancak fark gerçekse değişir.
            </p>
          </div>
        </div>
        <div>
          <Label>Beş olası neden · birini seç</Label>
          <ol className="mt-3 grid gap-1.5">
            {GAP_CAUSES.map((x, i) => {
              const on = x.id === id;
              return (
                <li key={x.id}>
                  <button
                    onClick={() => setId(x.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors"
                    style={on ? { background: C.ink, color: "#fff" } : { background: C.bg }}
                  >
                    <span className="text-lg font-extrabold" style={{ ...display, color: C.accent }}>{i + 1}</span>
                    {x.cause}
                  </button>
                </li>
              );
            })}
          </ol>
          <dl key={c.id} className="cfade mt-4 grid gap-3 sm:grid-cols-3">
            {([["Nasıl kontrol edilir", c.check], ["Doğruysa", c.ifTrue], ["Ne yaparız", c.action]] as const).map(([l, v]) => (
              <div key={l} className="rounded-xl border p-3" style={{ borderColor: C.line }}>
                <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>{l}</dt>
                <dd className="mt-1 text-sm leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 7. Tests (Hedef 2, brief s.11–12) ---------- */

function Tests() {
  const [t, setT] = useState<string>(TEST_CARDS[0]!.id);
  const sel = TEST_CARDS.find((x) => x.id === t);
  const fields: [string, keyof (typeof TEST_CARDS)[number]][] = [
    ["Hipotez", "hypothesis"],
    ["Sabit tutulanlar", "fixed"],
    ["Birincil KPI", "kpi1"],
    ["İkincil metrikler", "kpi2"],
    ["Veri kaynağı", "source"],
    ["Durdurma kuralı", "stop"],
    ["Yorumlama", "read"],
  ];
  return (
    <Band id="testler" kicker={<Kick goal={2} text="A/B test kartları" page="s.11–12" />} title="Kazanan tıklamaya göre değil, nitelikli başvuruya göre seçilir.">
      <Tabs items={[...TEST_CARDS.map((c) => [c.id, c.tab] as [string, string]), ["halka", "Destek: halka testi"]]} value={t} onChange={setT} />
      <div key={t} className="cfade mt-5">
        {sel ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <Chip tone={sel.goal === "Optimizasyon" ? "accent" : "ink"}>{sel.goal === "Optimizasyon" ? "Hedef 2 · Optimizasyon" : "Hedef 1 · Ölçüm"}</Chip>
              <div className="mt-3 space-y-2">
                {([["A", "Kontrol", sel.a], ["B", "Alternatif", sel.b]] as const).map(([k, l, v]) => (
                  <div key={k} className="flex gap-3 rounded-2xl p-4" style={k === "A" ? { background: C.white, border: `1px solid ${C.line}` } : { background: C.ink, color: C.bg }}>
                    <span className="text-3xl font-extrabold leading-none" style={{ ...display, color: k === "B" ? C.accent : C.ink }}>{k}</span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider opacity-60">{l}</p>
                      <p className="mt-0.5 font-semibold leading-snug">{v}</p>
                    </div>
                  </div>
                ))}
              </div>
              {sel.note ? <p className="mt-3 text-sm" style={{ color: C.muted }}>{sel.note}</p> : null}
            </div>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {fields.map(([l, k]) => (
                <div key={l} className={k === "read" ? "sm:col-span-2" : undefined}>
                  <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>{l}</dt>
                  <dd className="mt-0.5 text-[15px] leading-snug">{String(sel[k] ?? "")}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <Rings />
        )}
      </div>
    </Band>
  );
}

function Rings() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const dots = (cx: number, seed: number) =>
    Array.from({ length: 30 }, (_, i) => {
      const a = (i * 137.5 + seed) * (Math.PI / 180);
      const r = 20 + ((i * 53 + seed) % 100);
      return { x: cx + Math.cos(a) * r, y: 140 + Math.sin(a) * r, inner: r < 58 };
    });
  const Store = ({ cx, label, ad }: { cx: number; label: string; ad: boolean }) => (
    <g>
      <circle cx={cx} cy="140" r="122" fill="none" stroke={C.faint} strokeDasharray="4 6" />
      <circle cx={cx} cy="140" r="58" fill={ad && seen ? `${C.accent}30` : "transparent"} style={{ transition: `fill .8s ${EASE} 1.2s` }} stroke={ad ? C.accent : C.faint} strokeWidth="2" />
      {dots(cx, ad ? 11 : 47).map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r="4"
          fill={d.inner && ad && seen ? C.accent : C.faint}
          style={{ opacity: seen ? 1 : 0, transition: `opacity .4s ${EASE} ${i * 40}ms, fill .6s ${EASE} ${1400 + i * 20}ms` }}
        />
      ))}
      <rect x={cx - 12} y="128" width="24" height="24" rx="5" fill={C.ink} />
      <text x={cx} y="292" textAnchor="middle" fontSize="16" fontWeight="700" fill={C.ink}>{label}</text>
    </g>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
      <div ref={ref}>
        <svg viewBox="0 0 640 305" className="h-auto w-full" style={{ maxHeight: "46vh" }} role="img" aria-label="Halka testi şeması">
          {Store({ cx: 160, label: "Test mağazası · reklam açık", ad: true })}
          {Store({ cx: 480, label: "Kontrol mağazası · reklam yok", ad: false })}
        </svg>
      </div>
      <div className="space-y-4 text-lg leading-snug">
        <p>Reklam yalnız mağazanın yakın çevresinde yayınlanır.</p>
        <p>Nebim'deki satışlarda iç halkanın payı, kontrol mağazasına göre artıyor mu?</p>
        <p style={{ color: C.accent }}>Kimse tanınmadan, tıklamayan ve başvurmayan müşterinin katkısı da görülür.</p>
        <p className="text-sm" style={{ color: C.muted }}>Destekleyici bir yöntem: tekil satış atfı yapmaz, toplu artışı gösterir.</p>
      </div>
    </div>
  );
}

/* ---------- 7b. Creative example (brief s.11–13) ---------- */

function RobotTop({ x, y, r = 46 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy={r * 0.18} rx={r * 1.02} ry={r * 0.32} fill="rgba(0,0,0,0.12)" />
      <circle r={r} fill="#2A2E45" />
      <circle r={r * 0.92} fill="#3A3F5C" />
      <circle r={r * 0.3} cy={-r * 0.28} fill="#1B1F3B" />
      <circle r={r * 0.14} cy={-r * 0.28} fill={C.teal} />
      <rect x={-r * 0.5} y={r * 0.38} width={r} height={r * 0.12} rx={r * 0.06} fill="#565C7E" />
    </g>
  );
}

function AdFrame({ label, children, caption }: { label: string; children: ReactNode; caption: ReactNode }) {
  return (
    <figure className="w-full max-w-[300px]">
      <div className="overflow-hidden rounded-[22px] border shadow-[0_18px_40px_-20px_rgba(27,31,59,0.45)]" style={{ borderColor: C.line, background: "#fff" }}>
        <div className="flex items-center gap-2 px-3 py-2 text-xs">
          <span className="h-6 w-6 rounded-full" style={{ background: `linear-gradient(135deg, ${C.accent}, #FFB347)` }} />
          <span className="font-bold">magaza_ornek</span>
          <span style={{ color: C.faint }}>· Sponsorlu</span>
        </div>
        {children}
        <div className="flex items-center justify-between px-3 py-2.5 text-sm" style={{ background: "#F3F4F8" }}>
          <span className="font-semibold">Hemen başvur</span>
          <span style={{ color: C.muted }}>›</span>
        </div>
        <p className="px-3 py-2 text-xs leading-snug" style={{ color: C.muted }}>{caption}</p>
      </div>
      <figcaption className="mt-2 text-center text-sm font-bold">{label}</figcaption>
    </figure>
  );
}

function Creative() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <Band id="kreatif" tone="white" kicker={<Kick goal={2} text="Kreatif örneği" page="s.11–13" />} title="Aynı ürün, aynı teklif. Değişen yalnız görselin anlattığı.">
      <div ref={ref} className="grid gap-8 lg:grid-cols-[auto_auto_1fr] lg:items-start">
        <AdFrame label="A · Ürün / fiyat" caption={<>{CREATIVE.product}: {CREATIVE.spec}. Kredi kartsız taksit, mağazada teslim.</>}>
          <svg viewBox="0 0 300 375" className="block w-full" role="img" aria-label="Ürün ve fiyat odaklı reklam taslağı">
            <rect width="300" height="375" fill="#F1EFE9" />
            <rect y="0" width="300" height="70" fill={C.ink} />
            <text x="16" y="31" fontSize="13" fontWeight="700" fill={C.accent}>KREDİ KARTSIZ TAKSİT</text>
            <text x="16" y="54" fontSize="18" fontWeight="800" fill="#fff">{CREATIVE.product}</text>
            <RobotTop x={150} y={175} r={68} />
            <rect x="196" y="196" width="76" height="60" rx="10" fill="#fff" stroke={C.line} />
            <rect x="214" y="208" width="40" height="34" rx="5" fill="#E7E5DF" />
            <text x="16" y="292" fontSize="12" fontWeight="600" fill={C.muted}>{CREATIVE.price}</text>
            <text x="16" y="326" fontSize="30" fontWeight="800" fill={C.ink}>{CREATIVE.plan}</text>
            <text x="16" y="352" fontSize="12" fontWeight="600" fill={C.muted}>Mağazada aynı gün teslim</text>
          </svg>
        </AdFrame>
        <AdFrame label="B · Fayda / deneyim (kısa video)" caption={<>Eve geldiğinizde yerler temiz. {CREATIVE.product}, {CREATIVE.plan} kredi kartsız taksitle.</>}>
          <svg viewBox="0 0 300 375" className="block w-full" role="img" aria-label="Kullanım sahnesi odaklı reklam taslağı">
            <rect width="300" height="375" fill="#FBE9DD" />
            <rect y="235" width="300" height="140" fill="#E9CFBC" />
            <rect x="196" y="40" width="74" height="96" rx="6" fill="#fff" opacity="0.7" />
            <line x1="233" y1="40" x2="233" y2="136" stroke="#E9CFBC" strokeWidth="3" />
            <rect x="24" y="150" width="150" height="62" rx="16" fill={C.ink2} />
            <rect x="16" y="176" width="166" height="48" rx="14" fill="#3A3F5C" />
            <rect x="30" y="224" width="8" height="14" fill={C.ink2} />
            <rect x="160" y="224" width="8" height="14" fill={C.ink2} />
            <path d="M40 300 C 110 270, 190 330, 260 290" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
            <g style={{ transform: seen ? "translateX(170px)" : "translateX(0px)", transition: reduced() ? "none" : "transform 4s ease-in-out .4s" }}>
              <g transform="translate(0 0) scale(1 0.55)">
                <RobotTop x={70} y={530} r={30} />
              </g>
            </g>
            <text x="20" y="58" fontSize="20" fontWeight="800" fill={C.ink}>Eve geldiğinde</text>
            <text x="20" y="84" fontSize="20" fontWeight="800" fill={C.ink}>yerler temiz.</text>
            <rect x="20" y="335" width="150" height="26" rx="13" fill={C.ink} />
            <text x="32" y="352" fontSize="12" fontWeight="700" fill="#fff">{CREATIVE.plan}</text>
            <circle cx="275" cy="22" r="11" fill="rgba(0,0,0,0.35)" />
            <path d="M271 16 L281 22 L271 28 Z" fill="#fff" />
          </svg>
        </AdFrame>
        <div className="space-y-5 text-sm">
          <div>
            <Label>Neden {CREATIVE.product.toLowerCase()}</Label>
            <ul className="mt-2 space-y-1">
              {CREATIVE.why.map((w) => <li key={w}>· {w}</li>)}
            </ul>
            <p className="mt-1.5 text-xs" style={{ color: C.muted }}>{CREATIVE.alt} Fiyatlar örnektir.</p>
          </div>
          <div>
            <Label>Sabit tutulanlar</Label>
            <div className="mt-2 flex flex-wrap gap-1.5">{CREATIVE.same.map((x) => <Chip key={x} tone="soft">{x}</Chip>)}</div>
          </div>
          <div>
            <Label>Değişen</Label>
            <p className="mt-1">{CREATIVE.diff}</p>
          </div>
          <div className="rounded-xl p-3" style={{ background: C.bg }}>
            <p><b>Birincil KPI:</b> nitelikli başvuru oranı. <b>İkincil:</b> bağlantı tıklaması, form tamamlama, eşleşen satış.</p>
            <p className="mt-1" style={{ color: C.muted }}>Kazanan tıklamaya göre seçilmez. Tam test kartı: <a href="#testler" className="font-semibold underline" style={{ color: C.ink }}>A/B testleri</a></p>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 12. Research areas (outside the brief) ---------- */

function ResearchAreas() {
  const [id, setId] = useState(RESEARCH[0]!.id);
  const r = RESEARCH.find((x) => x.id === id) ?? RESEARCH[0]!;
  const mine = r.tag === "Benim projem";
  return (
    <Band id="arastirma" tone="dark" kicker={<>Brif dışı <span style={{ opacity: 0.55 }}>·</span> QualiFi Lab araştırma alanları</>} title="Bu vakadan doğan, benim de sahada yer alacağım sorular">
      <Tabs dark items={RESEARCH.map((x) => [x.id, x.tab] as [string, string])} value={id} onChange={setId} />
      <div key={r.id} className="cfade mt-5 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Chip tone={mine ? "accent" : "soft"}>{r.tag}</Chip>
          <p className="mt-3 text-2xl font-extrabold leading-snug" style={display}>{r.question}</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl p-3" style={{ background: C.ink2 }}>
              <p className="text-xs font-bold opacity-60">KONTROL</p>
              <p className="mt-1 text-sm font-semibold">{r.a}</p>
            </div>
            <div className="rounded-xl p-3" style={{ background: C.ink2, boxShadow: `inset 0 0 0 2px ${C.accent}` }}>
              <p className="text-xs font-bold" style={{ color: C.accent }}>ALTERNATİF</p>
              <p className="mt-1 text-sm font-semibold">{r.b}</p>
            </div>
          </div>
        </div>
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>Nasıl ölçülür</dt>
            <dd className="mt-1 opacity-90">{r.measure}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>Kanıt durumu</dt>
            <dd className="mt-1 opacity-90">{r.evidence}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>Benim rolüm</dt>
            <dd className="mt-1 opacity-90">{r.role}</dd>
          </div>
        </dl>
      </div>
      <p className="mt-6 text-xs opacity-50">Bu bölüm [Sansürlendi] brifinin parçası değildir; vaka sonrası araştırma önerileridir.</p>
    </Band>
  );
}

/* ---------- Side progress (desktop) ---------- */

function Progress() {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Bölümler" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex" style={{ opacity: active ? 1 : 0, transition: "opacity .4s" }}>
      {NAV.map(([id, t]) => {
        const on = id === active;
        return (
          <a key={id} href={`#${id}`} className="group flex items-center gap-2" aria-current={on ? "true" : undefined}>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100"
              style={{ background: C.ink, color: "#fff", opacity: on ? 1 : undefined }}
            >
              {t}
            </span>
            <span className="block rounded-full transition-all" style={{ width: on ? 10 : 6, height: on ? 10 : 6, background: on ? C.accent : C.faint, boxShadow: "0 0 0 2px rgba(255,255,255,0.7)" }} />
          </a>
        );
      })}
    </nav>
  );
}

/* ---------- 8. KPI chain (brief s.4) ---------- */

function KpiChain() {
  const [ref, seen] = useInView<HTMLOListElement>(0.3);
  return (
    <Band id="kpi" tone="dark" kicker={<Kick goal={0} text="KPI zinciri" page="s.4" />} title="Tıklama → nitelikli başvuru → eşleşen satış. Her halka ayrı ölçülür.">
      <ol ref={ref} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {KPIS.map((k, i) => (
          <li key={k.stage} className="relative flex flex-col rounded-2xl p-4" style={{ background: k.stage === "Eşleşme" ? C.accent : C.ink2, ...stg(seen, i, 140) }}>
            {i < KPIS.length - 1 ? <span className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold lg:flex" style={{ background: C.bg, color: C.ink }}>→</span> : null}
            <span className="text-xs font-bold opacity-70">{i + 1}</span>
            <p className="text-lg font-extrabold" style={display}>{k.stage}</p>
            <p className="mt-2 text-sm font-semibold leading-snug">{k.metric}</p>
            <p className="mt-2 font-mono text-xs opacity-80">{k.formula}</p>
            <p className="mt-auto pt-3 text-sm italic opacity-90">{k.meaning}</p>
            <p className="mt-1 text-xs opacity-60">{k.src}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="rounded-xl px-4 py-3 text-lg font-bold" style={{ background: C.bg, color: C.ink }}>
          Eşleşme oranının artması tek başına satış artışı değildir.
        </span>
        <span className="text-sm opacity-70">Yalnız daha çok satışı görebildiğimizi gösterir. Satış etkisi A/B ve halka testiyle ölçülür.</span>
      </div>
    </Band>
  );
}

/* ---------- 9. Risk matrix + KVKK ---------- */

function Risk() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const levels = ["Düşük", "Orta", "Yüksek"];
  const bg = (p: number, i: number) => {
    const s = p + i;
    return s >= 4 ? "#FDECEC" : s >= 2 ? "#FFF4E0" : "#E6F4F1";
  };
  return (
    <Band id="risk" kicker={<Kick goal={0} text="Risk matrisi ve KVKK" page="s.2, s.13" />} title="Yapmayacaklarımız da kararın parçası">
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid grid-cols-[2rem_1fr] gap-2">
          <div className="flex items-center justify-center">
            <span className="-rotate-90 whitespace-nowrap text-xs font-bold uppercase tracking-wider" style={{ color: C.muted }}>Olasılık →</span>
          </div>
          <div>
            <div ref={ref} className="grid grid-cols-3 gap-2">
              {[2, 1, 0].map((p) =>
                [0, 1, 2].map((i) => (
                  <div key={`${p}-${i}`} className="min-h-[5.5rem] rounded-xl p-2" style={{ background: bg(p, i), ...stg(seen, (2 - p) * 3 + i, 60) }}>
                    <div className="flex flex-wrap gap-1">
                      {RISKS.filter((r) => r.p === p && r.i === i).map((r) => (
                        <span key={r.name} className="rounded-md px-2 py-0.5 text-xs font-semibold" style={r.avoid ? { background: C.ink, color: "#fff" } : { background: "rgba(255,255,255,0.85)" }}>
                          {r.avoid ? "✕ " : ""}{r.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )),
              )}
            </div>
            <div className="mt-2 grid grid-cols-3 text-center text-xs font-bold uppercase tracking-wider" style={{ color: C.muted }}>
              {levels.map((l) => <span key={l}>{l}</span>)}
            </div>
            <p className="mt-1 text-center text-xs font-bold uppercase tracking-wider" style={{ color: C.muted }}>Etki →</p>
          </div>
        </div>
        <div>
          <p className="text-sm"><Chip>✕</Chip> <b>Önermiyoruz:</b> beğenenleri toplu çekmek ve kamerayla yaş tahmini. Rıza ve güven riski kazanımdan büyük.</p>
          <Label>
            <span className="mt-5 block">KVKK kontrolleri</span>
          </Label>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {KVKK_CONTROLS.map((k) => (
              <li key={k} className="rounded-xl p-3 text-sm font-semibold" style={{ background: "#E6F4F1", color: C.teal }}>{k}</li>
            ))}
          </ul>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 10. Pilot gates (brief s.15) ---------- */

function Pilot() {
  const [ref, seen] = useInView<HTMLOListElement>(0.3);
  return (
    <Band id="pilot" tone="dark" kicker={<Kick goal={0} text="Pilot ve karar kapıları" page="s.15–16" />} title="Beş kapı. Her kapı geçilmeden bir sonrakine geçilmez.">
      <div className="relative mb-4 hidden h-1 rounded-full md:block" style={{ background: "rgba(255,255,255,0.1)" }}>
        <span className="absolute left-0 top-0 h-1 rounded-full" style={{ width: seen ? "10%" : 0, background: C.accent, transition: `width 1.2s ${EASE} .3s` }} />
      </div>
      <ol ref={ref} className="grid gap-3 md:grid-cols-5">
        {GATES.map((g, i) => (
          <li key={g.n} className="flex flex-col rounded-2xl p-4" style={{ background: g.now ? C.accent : C.ink2, ...stg(seen, i, 120) }}>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-extrabold" style={display}>{g.n}</span>
              {g.now ? <span className="cpulse rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">Şu an</span> : null}
            </div>
            <p className="mt-1 text-lg font-extrabold" style={display}>{g.name}</p>
            <p className="mt-2 text-sm leading-snug opacity-90">{g.what}</p>
            <p className="mt-3 text-xs opacity-70">Sorumlu: {g.who}</p>
            <p className="mt-auto border-t pt-2 text-sm font-semibold" style={{ borderColor: "rgba(255,255,255,0.15)" }}>Kapı: {g.gate}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        <p className="rounded-xl p-3" style={{ background: C.ink2 }}><b style={{ color: C.accent }}>1. dalga:</b> A1–A2 ve B1–B2 testleri, kreatif A/B.</p>
        <p className="rounded-xl p-3" style={{ background: C.ink2 }}><b style={{ color: C.accent }}>2. dalga:</b> Form doldurmayanlar: DM ve sayfa kodu, bölge bazlı.</p>
        <p className="rounded-xl p-3" style={{ background: C.ink2 }}><b style={{ color: C.accent }}>Sonra:</b> Kazanan kalıcı olur, diğeri yedek plan. Eşikler ekiple belirlenir.</p>
      </div>
    </Band>
  );
}

/* ---------- 11. Verification list (brief s.14) + questions ---------- */

function Verify() {
  const [ref, seen] = useInView<HTMLUListElement>(0.3);
  const tone = { Mevcut: "teal", İstenecek: "soft", "Teyit gerekli": "red" } as const;
  return (
    <Band id="dogrulama" kicker={<Kick goal={0} text="4 Aralık · Doğrulama listesi" page="s.14" />} title="Bunlar netleşmeden hiçbir sonuç gerçek satış diye sunulmaz.">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr]">
        <ul ref={ref} className="space-y-2">
          {VERIFY.map(([item, st], i) => (
            <li key={item} className="flex items-center justify-between gap-3 rounded-xl px-4 py-2.5" style={{ background: C.white, ...stg(seen, i, 70) }}>
              <span className="text-sm font-semibold">{item}</span>
              <Chip tone={tone[st]}>{st}</Chip>
            </li>
          ))}
        </ul>
        <div>
          <Label>Toplantıda soracaklarımız</Label>
          <ol className="mt-3 space-y-3">
            {QUESTIONS.map((q, i) => (
              <li key={q} className="flex gap-4">
                <span className="text-2xl font-extrabold leading-none" style={{ ...display, color: C.accent }}>{i + 1}</span>
                <span className="leading-snug">{q}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Band>
  );
}
