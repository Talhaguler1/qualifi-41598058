import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LabMark } from "../logos";
import { PERSONAS, QUESTIONS, ROADMAP, SCENARIOS, STAGES, TESTS } from "./data";

const C = {
  bg: "#F6F4EE",
  ink: "#1B1F3B",
  ink2: "#262B4F",
  muted: "#5B6078",
  faint: "#9AA0B8",
  line: "#E3E0D6",
  accent: "#FF5A36",
  teal: "#0F9D8A",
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

const MOTION_CSS = `
@keyframes cfade { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
.cfade { animation: cfade .5s ${EASE} both }
@keyframes cbob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(6px) } }
.cbob { animation: cbob 1.8s ease-in-out infinite }
@keyframes cdraw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
.cdraw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: cdraw .55s cubic-bezier(.4,0,.2,1) forwards }
@media (prefers-reduced-motion: reduce) { .cfade, .cbob { animation: none } .cdraw { animation: none; stroke-dashoffset: 0 } }
`;

/** Space / PageDown / ArrowDown moves to the next slide and centres it; Shift+Space / PageUp / ArrowUp goes back. */
function useSlideKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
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
      <Hero />
      <Story />
      <Journey />
      <Scenarios />
      <HowItLinks />
      <Tests />
      <Roadmap />
      <Questions />
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm sm:px-8" style={{ color: C.muted }}>
        <a href="/projeler" className="font-semibold hover:underline" style={{ color: C.ink }}>QualiFi Lab projesi</a>
        <p className="mt-2 max-w-3xl">
          Çalışma taslağıdır. Özşanal'ın gerçek müşteri ve reklam verileri burada yer almaz; örnekler, kodlar ve kişiler kurgusaldır.
        </p>
      </footer>
    </main>
  );
}

/* ---------- Layout ---------- */

function Band({ id, dark, kicker, title, children }: { id: string; dark?: boolean; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={id} data-slide className="flex min-h-screen items-center" style={dark ? { background: C.ink, color: C.bg } : undefined}>
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <p className="text-sm font-bold" style={{ color: C.accent }}>{kicker}</p>
          <h2 className="mt-3 max-w-4xl text-3xl font-extrabold leading-[1.05] sm:text-[2.75rem]" style={display}>{title}</h2>
        </Reveal>
        <Reveal delay={150} className="mt-10">{children}</Reveal>
      </div>
    </section>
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
            className="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
            style={on ? { background: C.accent, color: "#fff" } : { background: dark ? "rgba(255,255,255,0.08)" : "rgba(27,31,59,0.06)" }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- 1. Hero ---------- */

function Hero() {
  const d = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });
  return (
    <section data-slide style={{ background: C.ink, color: C.bg }}>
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
        <div className="flex min-h-[78vh] flex-col justify-center pb-16 pt-6">
          <p className="cfade text-sm font-bold" style={{ color: C.accent, ...d(0) }}>Özşanal Innovation Lab · Ölçüm tasarımı</p>
          <h1 className="cfade mt-4 max-w-4xl text-5xl font-extrabold leading-[1] sm:text-7xl" style={{ ...display, ...d(120) }}>
            Reklamı gören hiçbir müşteri ölçümün dışında kalmasın.
          </h1>
          <p className="cfade mt-6 max-w-2xl text-lg opacity-70 sm:text-xl" style={d(260)}>
            Bugün iz, form doldurulmazsa sayfa ile mağaza arasında kopuyor. Bir müşterinin yolculuğunu birlikte izleyelim.
          </p>
          <a href="#hikaye" className="cfade mt-14 flex items-center gap-3 text-sm font-semibold opacity-80 hover:opacity-100" style={d(420)}>
            <span className="cbob flex h-10 w-10 items-center justify-center rounded-full border-2" style={{ borderColor: C.accent, color: C.accent }}>↓</span>
            Aşağı kaydır
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- 1b. Scroll story ---------- */

const STORY = [
  { t: "Ayşe reklamı görür", d: "Instagram'da taksitli bir kampanya. Platform gösterimi sayar ama Ayşe'yi tanımaz." },
  { t: "Yönlendirme sayfasına gelir", d: "Ziyaret, kimliği bilinmeyen bir cihaz olarak kaydedilir." },
  { t: "Form doldurmaz", d: "Telefon numarası yok. Bugünkü eşleştirmede iz tam burada kopar." },
  { t: "Üç gün sonra mağazadan alır", d: "Satış Nebim'e düşer ama reklamla bağı kurulamaz. Bu satış “dijitalden gelmedi” sayılır." },
  { t: "Senaryolar köprüyü kurar", d: "Sayfa kodu, WhatsApp referansı, DM kodu ya da kimlik grafiği: iz koptuğu yerden satışa yeniden bağlanır." },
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

  const X = [70, 230, 390, 540];
  const Y = 150;
  const pos: [number, number][] = [[X[0]!, Y], [X[1]!, Y], [310, 285], [X[3]!, Y], [X[3]!, Y]];
  const [px, py] = pos[step] ?? pos[0]!;
  const dotColor = step === 2 ? "#E5484D" : step === 3 ? C.faint : C.accent;
  const lit = (on: boolean, color: string = C.accent) => ({ stroke: on ? color : "rgba(246,244,238,0.18)", transition: `stroke .6s ${EASE}` });
  const names = ["Reklam", "Sayfa", "Mağaza", "Satış"];
  const bridge = step === 4;

  return (
    <section id="hikaye" style={{ background: C.ink, color: C.bg }}>
      <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="sticky top-0 z-10 -mx-5 px-5 py-4 lg:mx-0 lg:h-screen lg:px-0 lg:py-0" style={{ background: C.ink }}>
          <div className="flex h-full items-center">
            <svg viewBox="0 0 610 340" className="h-auto w-full" role="img" aria-label="Bir müşterinin reklamdan satışa yolculuğu">
              <line x1={X[0]} y1={Y} x2={X[1]} y2={Y} strokeWidth="4" style={lit(step >= 1)} />
              <line x1={X[2]} y1={Y} x2={X[3]} y2={Y} strokeWidth="4" style={lit(step >= 3, bridge ? C.accent : C.faint)} />
              <line x1={X[1]} y1={Y} x2={X[2]} y2={Y} strokeWidth="4" stroke="rgba(246,244,238,0.18)" strokeDasharray="3 9" />
              <path
                d={`M${X[1]} ${Y} L${X[2]} ${Y}`}
                pathLength={1}
                stroke={C.accent}
                strokeWidth="6"
                strokeDasharray="1"
                strokeLinecap="round"
                style={{ strokeDashoffset: bridge ? 0 : 1, transition: `stroke-dashoffset 1.1s ${EASE}` }}
              />
              <g style={{ opacity: step >= 2 && !bridge ? 1 : 0, transition: "opacity .5s" }}>
                <path d="M290 132 L302 168 M306 132 L318 168" stroke="#E5484D" strokeWidth="4" strokeLinecap="round" />
                <text x="310" y="115" textAnchor="middle" fontSize="15" fontWeight="700" fill="#E5484D">iz kopuyor</text>
              </g>
              <g style={{ opacity: bridge ? 1 : 0, transform: bridge ? "none" : "translateY(10px)", transition: `all .7s ${EASE} .5s` }}>
                {["A1", "A2", "B1", "B2"].map((s, i) => (
                  <g key={s}>
                    <rect x={248 + i * 32} y={98} width="28" height="24" rx="12" fill={C.accent} />
                    <text x={262 + i * 32} y={115} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{s}</text>
                  </g>
                ))}
              </g>
              {names.map((n, i) => {
                const on = (i === 0 && step >= 0) || (i === 1 && step >= 1) || (i >= 2 && step >= 3);
                return (
                  <g key={n}>
                    <circle cx={X[i]} cy={Y} r="24" fill={C.ink} strokeWidth="3" style={lit(on, i >= 2 && !bridge ? C.faint : C.bg)} />
                    <text x={X[i]} y={Y + 56} textAnchor="middle" fontSize="18" fontWeight="700" fill={C.bg} style={{ opacity: on ? 1 : 0.35, transition: "opacity .6s" }}>{n}</text>
                  </g>
                );
              })}
              <g style={{ transform: `translate(${px}px, ${py}px)`, transition: `transform .9s ${EASE}` }}>
                <circle r="26" fill={dotColor} opacity="0.2" style={{ transition: "fill .6s" }} />
                <circle r="12" fill={dotColor} style={{ transition: "fill .6s" }} />
              </g>
              <text x={X[3]} y={Y - 42} textAnchor="middle" fontSize="14" fontWeight="700" fill={bridge ? C.accent : C.faint} style={{ opacity: step >= 3 ? 1 : 0, transition: "all .6s" }}>
                {bridge ? "reklama bağlandı" : "bağlantısız satış"}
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
              <span className="text-sm font-bold" style={{ color: C.accent }}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl" style={display}>{s.t}</h3>
              <p className="mt-3 text-lg opacity-75">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Journey + coverage ---------- */

const RING = { cx: 300, cy: 300, r: 210 };
/** Stage 0 (taban) sits in the centre; stages 1–8 go clockwise from the top. */
function stagePoint(n: number, r = RING.r) {
  if (n === 0) return { x: RING.cx, y: RING.cy, a: 0 };
  const a = -Math.PI / 2 + ((n - 1) * 2 * Math.PI) / 8;
  return { x: RING.cx + Math.cos(a) * r, y: RING.cy + Math.sin(a) * r, a };
}

function segmentPath(from: number, to: number) {
  const p = stagePoint(from);
  const q = stagePoint(to);
  if (from === to) {
    const k = 0.32;
    const x1 = RING.cx + Math.cos(p.a - k) * (RING.r + 95);
    const y1 = RING.cy + Math.sin(p.a - k) * (RING.r + 95);
    const x2 = RING.cx + Math.cos(p.a + k) * (RING.r + 95);
    const y2 = RING.cy + Math.sin(p.a + k) * (RING.r + 95);
    return `M${p.x} ${p.y} C${x1} ${y1} ${x2} ${y2} ${p.x} ${p.y}`;
  }
  if (from === 0 || to === 0) return `M${p.x} ${p.y} L${q.x} ${q.y}`;
  const fwd = (to - from + 8) % 8;
  if (fwd === 1) return `M${p.x} ${p.y} A${RING.r} ${RING.r} 0 0 1 ${q.x} ${q.y}`;
  const back = fwd > 4;
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const t = back ? 0.75 : 0.35;
  const cx = mx + (RING.cx - mx) * t;
  const cy = my + (RING.cy - my) * t;
  return `M${p.x} ${p.y} Q${cx} ${cy} ${q.x} ${q.y}`;
}

const SHORT: Record<number, string> = { 0: "Taban", 1: "Gösterim", 2: "Etkileşim", 3: "Sayfa", 4: "Talep", 5: "Mağaza", 6: "Taksit", 7: "Satış", 8: "Satış sonrası" };

function Journey() {
  const [id, setId] = useState(PERSONAS[0]!.id);
  const p = PERSONAS.find((x) => x.id === id) ?? PERSONAS[0]!;
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const seg = 0.55;
  const visits: Record<number, number> = {};
  const badges = p.steps.map(([s], i) => {
    const k = visits[s] ?? 0;
    visits[s] = k + 1;
    const pt = s === 0 ? { x: RING.cx + 26 + k * 26, y: RING.cy - 30 } : stagePoint(s, RING.r - 52 - k * 26);
    return { i, x: pt.x, y: pt.y };
  });
  return (
    <Band id="yolculuk" kicker="Müşteri yolculuğu" title="Yolculuk bir döngü: satış tek ziyarette gelmez, satıştan sonra da bitmez.">
      <div ref={ref} className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
        <svg viewBox="-20 -20 640 640" className="mx-auto h-auto w-full max-w-[520px]" style={{ maxHeight: "62vh" }} role="img" aria-label={`${p.name} yolculuğu`}>
          <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke={C.line} strokeWidth="10" />
          {STAGES.filter((s) => s.n > 0).map((s) => {
            const m = stagePoint(s.n + 0.5 > 8 ? 0.5 : s.n + 0.5);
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
            const lab = stagePoint(s.n, RING.r + 58);
            return (
              <g key={s.n}>
                <circle cx={pt.x} cy={pt.y} r={s.n === 0 ? 40 : 30} fill={on ? "#fff" : C.bg} stroke={on ? C.ink : C.faint} strokeWidth="3" style={{ transition: "all .4s" }} />
                {s.n === 0 ? (
                  <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={on ? C.ink : C.faint}>Taban</text>
                ) : (
                  <text x={lab.x} y={lab.y + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill={on ? C.ink : C.faint}>{SHORT[s.n]}</text>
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
                className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold transition-colors"
                style={x.id === id ? { background: C.ink, color: "#fff" } : { background: "rgba(27,31,59,0.06)" }}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: x.color }}>
                  {x.name.charAt(0)}
                </span>
                {x.name.split(",")[0]}
              </button>
            ))}
          </div>
          <div key={p.id} className="cfade mt-6">
            <p className="text-2xl font-extrabold" style={display}>
              {p.name} <span style={{ color: C.muted }}>· {p.product}</span>
            </p>
            <ol className="mt-4 space-y-2">
              {p.steps.map(([s, day, text], i) => (
                <li key={i} className="cfade flex items-baseline gap-3" style={{ animationDelay: `${i * seg * 1000}ms`, animationPlayState: seen ? "running" : "paused" }}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: p.color }}>{i + 1}</span>
                  <span className="w-16 shrink-0 text-sm font-semibold" style={{ color: C.muted }}>{day}</span>
                  <span>{text} <span className="text-sm" style={{ color: C.faint }}>· {SHORT[s]}</span></span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#FDECEC", color: "#C0392B" }}>Bugün: {p.today.toLowerCase()}</span>
              <span className="rounded-full px-3 py-1 font-semibold" style={{ background: "#E6F4F1", color: C.teal }}>Yakalayan: {p.fix}</span>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 3. Scenarios ---------- */

function Scenarios() {
  const subs = SCENARIOS.filter((s) => s.role !== "Kontrol");
  const [open, setOpen] = useState("A1");
  const sel = SCENARIOS.find((s) => s.id === open)!;
  const control = SCENARIOS.find((s) => s.id === (sel.group === "A" ? "A0" : "B0"))!;
  const people = PERSONAS.filter((x) => x.fix.includes(sel.id));
  return (
    <Band id="senaryolar" dark kicker="Senaryolar" title="Brifin iki senaryosu kontrol grubu. Dört alt senaryo onu yenmeye çalışıyor.">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {subs.map((s) => {
          const on = s.id === open;
          return (
            <button
              key={s.id}
              onClick={() => setOpen(s.id)}
              className="rounded-2xl p-5 text-left transition-colors"
              style={{ background: on ? C.accent : C.ink2 }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-4xl font-extrabold" style={display}>{s.id}</span>
                <span className="text-xs opacity-70">{s.group === "A" ? "Telefon dışı" : "Kişisel kod"}</span>
              </div>
              <div className="mt-3 text-lg font-bold leading-tight" style={display}>{s.name}</div>
            </button>
          );
        })}
      </div>

      <div key={sel.id} className="cfade mt-4 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr_1fr]" style={{ background: C.bg, color: C.ink }}>
        <div>
          <p className="text-lg font-bold" style={display}>{sel.idea}</p>
          <ol className="mt-4 space-y-2.5">
            {sel.parts.map((p, i) => (
              <li key={p} className="flex gap-3">
                <span className="font-extrabold" style={{ ...display, color: C.accent }}>{i + 1}</span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-bold" style={{ color: C.teal }}>Güçlü</p>
            <p className="mt-1">{sel.plus}</p>
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: "#E5484D" }}>Zayıf</p>
            <p className="mt-1">{sel.minus}</p>
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: C.muted }}>Karşılaştırıldığı kontrol</p>
            <p className="mt-1">{control.name}</p>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold" style={{ color: C.muted }}>Ölçüme kattığı kişiler</p>
          <ul className="mt-3 space-y-2.5">
            {people.map((x) => (
              <li key={x.id} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: x.color }}>{x.name.charAt(0)}</span>
                <span className="leading-tight"><b>{x.name.split(",")[0]}</b><br /><span className="text-sm" style={{ color: C.muted }}>{x.product}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Band>
  );
}

/* ---------- 4. How it links: identity graph + code ---------- */

function HowItLinks() {
  const [v, setV] = useState<"graf" | "kod">("graf");
  return (
    <Band id="baglanti" kicker="Altta ne çalışıyor" title="Dağınık izleri tek bir kişiye, tek bir haneye bağlamak">
      <Tabs items={[["graf", "A2 · Kimlik grafiği"], ["kod", "B · Kodun yolculuğu"]]} value={v} onChange={setV} />
      <div className="mt-8">{v === "graf" ? <Graph /> : <CodeFlow />}</div>
    </Band>
  );
}

function Graph() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const N = {
    dev: { x: 110, y: 110, t: "Cihaz" },
    ig: { x: 110, y: 270, t: "Instagram" },
    t1: { x: 270, y: 190, t: "Telefon 1" },
    lead: { x: 270, y: 330, t: "Talep" },
    adr: { x: 450, y: 80, t: "Adres + soyad" },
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
    <div>
      <div ref={ref} className="overflow-x-auto">
      <svg viewBox="0 0 900 400" className="h-auto w-full min-w-[620px]" role="img" aria-label="Kimlik grafiği örneği">
        <g style={{ opacity: seen ? 1 : 0, transition: `opacity 1s ${EASE}` }}>
          <ellipse cx="190" cy="215" rx="160" ry="170" fill={`${C.teal}14`} />
          <ellipse cx="710" cy="215" rx="160" ry="170" fill="#3D6BFF14" />
        </g>
        <text x="190" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill={C.teal}>Kişi 1 · reklamı gördü</text>
        <text x="710" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill="#3D6BFF">Kişi 2 · mağazadan aldı</text>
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
              <circle cx={N[k].x} cy={N[k].y} r="34" fill={hot ? C.accent : "#fff"} stroke={C.ink} strokeWidth="2.5" />
              <text x={N[k].x} y={N[k].y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={hot ? "#fff" : C.ink}>{N[k].t}</text>
            </g>
          );
        })}
      </svg>
      </div>
      <div className="mt-6 grid gap-6 text-lg sm:grid-cols-3">
        <p><b>Düz çizgi:</b> kesin bağ. Kişiyi yalnızca bunlar oluşturur.</p>
        <p><b style={{ color: C.accent }}>Kesikli çizgi:</b> olası bağ. Haneyi bulur, ayrı raporlanır.</p>
        <p><b>Koruma:</b> ortak telefonlar anahtar olmaz, büyük kümeler denetime düşer.</p>
      </div>
    </div>
  );
}

function CodeFlow() {
  const steps = ["Üret", "İlet", "Hatırlat", "Kasada oku", "Satışa bağla"];
  const doors = [["F", "Form"], ["S", "Sayfa"], ["D", "Instagram DM"], ["Q", "Mağaza QR"], ["P", "Paylaşım"]];
  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-[1fr_auto_1.3fr] lg:items-center">
        <div className="space-y-3">
          {doors.map(([p, n]) => (
            <div key={p} className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl font-mono text-lg font-bold text-white" style={{ background: C.ink }}>{p}</span>
              <span className="text-lg">{n}</span>
            </div>
          ))}
        </div>
        <div className="text-center">
          <div className="rounded-2xl px-6 py-5 font-mono text-3xl font-bold tracking-widest text-white" style={{ background: C.accent }}>P-3XW8Q1</div>
          <p className="mt-2 text-sm" style={{ color: C.muted }}>ilk harf kodun nereden geldiğini söyler</p>
        </div>
        <ol className="relative space-y-5 border-l-2 pl-6" style={{ borderColor: C.ink }}>
          {steps.map((s, i) => (
            <li key={s} className="relative text-lg font-semibold">
              <span className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-2" style={{ background: i === steps.length - 1 ? C.accent : C.bg, borderColor: C.ink }} />
              {s}
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-10 max-w-3xl text-lg" style={{ color: C.muted }}>
        Aynı kasa, beş farklı kapıdan gelen kodu okur.
      </p>
    </div>
  );
}

/* ---------- 5. Tests ---------- */

function Tests() {
  type T = "A" | "B-I" | "B-II" | "halka";
  const [t, setT] = useState<T>("A");
  const sel = TESTS.find((x) => x.id === t);
  const pick = (k: string) => sel?.rows.find((r) => r[0] === k)?.[1];
  return (
    <Band id="testler" dark kicker="A/B testleri" title="Her alt senaryo kontrolüne karşı test edilir">
      <Tabs dark items={[["A", "A: aynı kayıt, üç yöntem"], ["B-I", "B-I: sayfa kodu"], ["B-II", "B-II: sosyal kod"], ["halka", "Destek: halka testi"]]} value={t} onChange={setT} />
      <div className="mt-10">
        {sel ? (
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <svg viewBox="0 0 360 240" className="h-auto w-full" aria-hidden>
              <circle cx="60" cy="120" r="44" fill={C.accent} />
              <text x="60" y="125" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">{sel.id === "A" ? "Kayıtlar" : "Trafik"}</text>
              {sel.arms.map((a, i) => {
                const y = sel.arms.length === 3 ? 45 + i * 75 : 70 + i * 100;
                const short = i === 0 ? "Kontrol" : (a.split(":")[0] ?? a);
                return (
                  <g key={a}>
                    <path d={`M104 120 C 160 120, 160 ${y}, 205 ${y}`} fill="none" stroke={i === 0 ? C.faint : C.bg} strokeWidth="3" />
                    <rect x="205" y={y - 24} width="150" height="48" rx="24" fill={i === 0 ? "transparent" : C.bg} stroke={i === 0 ? C.faint : C.bg} strokeWidth="2" />
                    <text x="280" y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={i === 0 ? C.bg : C.ink}>{short.length > 18 ? `${short.slice(0, 17)}…` : short}</text>
                  </g>
                );
              })}
            </svg>
            <dl className="space-y-6">
              {(["Hipotez", "Birincil KPI", "Yorumlama"] as const).map((k) => (
                <div key={k}>
                  <dt className="text-sm font-bold" style={{ color: C.accent }}>{k === "Yorumlama" ? "Karar" : k}</dt>
                  <dd className="mt-1 text-xl leading-snug">{pick(k)}</dd>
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
      <circle cx={cx} cy="140" r="58" fill={ad && seen ? `${C.accent}40` : "transparent"} style={{ transition: `fill .8s ${EASE} 1.2s` }} stroke={ad ? C.accent : C.faint} strokeWidth="2" />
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
      <rect x={cx - 12} y="128" width="24" height="24" rx="5" fill={C.bg} />
      <text x={cx} y="292" textAnchor="middle" fontSize="16" fontWeight="700" fill={C.bg}>{label}</text>
    </g>
  );
  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
      <div ref={ref}>
      <svg viewBox="0 0 640 305" className="h-auto w-full" role="img" aria-label="Halka testi şeması">
        {Store({ cx: 160, label: "Test mağazası · reklam açık", ad: true })}
        {Store({ cx: 480, label: "Kontrol mağazası · reklam yok", ad: false })}
      </svg>
      </div>
      <div className="space-y-5 text-xl leading-snug">
        <p>Reklam yalnızca mağazanın yakın çevresinde yayınlanır.</p>
        <p>Nebim'deki alıcı adreslerinde iç halkanın payı, kontrol mağazasına göre artıyor mu?</p>
        <p style={{ color: C.accent }}>Kimse tanınmadan, tıklamayan müşteri de ölçülür.</p>
      </div>
    </div>
  );
}

/* ---------- 6. Roadmap ---------- */

function Roadmap() {
  const color = { done: C.teal, now: C.accent, next: C.ink, later: C.faint } as const;
  const label = { done: "Tamam", now: "Bugün", next: "Sırada", later: "Sonra" } as const;
  return (
    <Band id="yol" kicker="Yol haritası" title="Görüşmelerden pilota sekiz adım">
      <div className="overflow-x-auto pb-2">
        <ol className="relative grid min-w-[760px] grid-cols-8">
          <span className="absolute left-[6%] right-[6%] top-5 h-0.5" style={{ background: C.line }} />
          {ROADMAP.map((r) => (
            <li key={r.n} className="relative flex flex-col items-center px-2 text-center">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
                style={r.state === "later" ? { background: C.bg, border: `2px solid ${C.faint}`, color: C.faint } : { background: color[r.state], color: "#fff" }}
              >
                {r.n}
              </span>
              <span className="mt-3 text-xs font-bold" style={{ color: color[r.state] }}>{label[r.state]}</span>
              <span className="mt-1 font-bold leading-tight">{r.name}</span>
              <span className="mt-1 text-sm leading-snug" style={{ color: C.muted }}>{r.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </Band>
  );
}

/* ---------- 7. Questions ---------- */

function Questions() {
  return (
    <Band id="sorular" dark kicker="4 Aralık" title="Tahmin etmek yerine soruyoruz">
      <ol className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        {QUESTIONS.map((q, i) => (
          <li key={q} className="flex gap-5">
            <span className="text-4xl font-extrabold leading-none" style={{ ...display, color: C.accent }}>{i + 1}</span>
            <span className="text-lg leading-relaxed opacity-90">{q}</span>
          </li>
        ))}
      </ol>
    </Band>
  );
}
