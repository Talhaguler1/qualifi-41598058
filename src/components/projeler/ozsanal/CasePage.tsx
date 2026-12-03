import { useMemo, useState, type ReactNode } from "react";
import { LabMark } from "../logos";
import {
  CRITERIA, CROSS, HYPOTHESES, KPI_TREE, LAYERS, OPTIONS, QUESTIONS, RISKS, ROADMAP, SCENARIOS, SCHEMA, STAGES, TESTS,
  TODAY_LABEL, TYPES, WORK, type Layer,
} from "./data";

const C = {
  bg: "#F6F4EE",
  ink: "#1B1F3B",
  muted: "#5B6078",
  surface: "#FFFFFF",
  border: "#E3E0D6",
  accent: "#FF5A36",
  soft: "#FFE7E0",
};
const display = { fontFamily: "'Schibsted Grotesk Variable', system-ui, sans-serif", letterSpacing: "-0.02em" };
const layerColor = (l: Layer) => LAYERS.find((x) => x.id === l)!.color;

export function CasePage() {
  return (
    <main lang="tr" className="min-h-screen" style={{ background: C.bg, color: C.ink, fontFamily: "'Onest Variable', system-ui, sans-serif" }}>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <CaseLogo />
        <a href="/projeler" className="flex items-center gap-2 text-sm font-medium opacity-80 hover:opacity-100">
          <LabMark className="h-5" />
          <span className="hidden sm:inline">Tüm projeler</span>
        </a>
      </header>

      <Hero />
      <WorkMap />
      <Journey />
      <Layers />
      <Types />
      <Scenarios />
      <Scoring />
      <IdentityGraph />
      <CodeFlow />
      <Tests />
      <Rings />
      <Household />
      <Kpis />
      <Schema />
      <Risks />
      <Roadmap />
      <Questions />

      <footer className="mx-auto max-w-6xl border-t px-5 py-8 text-sm sm:px-8" style={{ borderColor: C.border, color: C.muted }}>
        <a href="/projeler" className="font-semibold hover:underline" style={{ color: C.ink }}>QualiFi Lab projesi</a>
        <p className="mt-2 max-w-3xl">
          Bu sayfa, Özşanal Innovation Lab CASE #001 için hazırlanan bir çalışma taslağını anlatır. Özşanal'ın gerçek müşteri ve reklam
          verileri burada yer almaz. Puanlar ve örnekler nitel, kodlar ve kişiler kurgusaldır; hiçbir sonuç gerçek performans olarak sunulmaz.
        </p>
      </footer>
    </main>
  );
}

function CaseLogo() {
  return (
    <div className="flex items-center gap-2 font-bold" style={display}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <rect width="40" height="40" rx="10" fill={C.ink} />
        <circle cx="11" cy="20" r="4" fill={C.accent} />
        <circle cx="29" cy="20" r="4" fill="#fff" />
        <path d="M15 20h10" stroke="#fff" strokeWidth="2.5" strokeDasharray="2 2.5" />
      </svg>
      <span className="text-lg">CASE #001</span>
    </div>
  );
}

function Section({ id, kicker, title, lead, children }: { id: string; kicker: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: C.accent }}>{kicker}</p>
      <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl" style={display}>{title}</h2>
      {lead ? <p className="mt-3 max-w-3xl text-lg leading-relaxed" style={{ color: C.muted }}>{lead}</p> : null}
      <div className="mt-8">{children}</div>
    </section>
  );
}

const card = { background: C.surface, borderColor: C.border };

function Chip({ children, color, solid }: { children: ReactNode; color: string; solid?: boolean }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={solid ? { background: color, color: "#fff" } : { background: `${color}1A`, color }}
    >
      {children}
    </span>
  );
}

/* ---------- Hero ---------- */

function Hero() {
  const nav = [
    ["yolculuk", "Yolculuk"], ["tipler", "19 tip"], ["senaryolar", "Senaryolar"], ["graf", "Kimlik grafiği"],
    ["testler", "Testler"], ["kpi", "KPI"], ["sorular", "Sorular"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full px-3 py-1" style={{ background: C.accent, color: "#fff" }}>Vaka çalışması · Ölçüm tasarımı</span>
        <span className="rounded-full border px-3 py-1" style={{ borderColor: C.border, color: C.muted }}>İlerleme: çerçeve ve senaryolar hazır</span>
      </div>
      <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] sm:text-6xl" style={display}>
        Reklamı gören hiçbir müşteri ölçümün dışında kalmasın.
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed sm:text-xl" style={{ color: C.muted }}>
        Özşanal Innovation Lab CASE #001 için hazırlanan çalışma: dijital reklam gösteriminden mağaza satışına kadar müşteri yolculuğunu,
        form doldurmayan müşteriyi de kapsayacak şekilde ölçülebilir kılmak. Telefon numarasına dayalı eşleştirmenin koptuğu yerleri
        iki senaryo, dört alt senaryo ve kontrollü testlerle kapatıyoruz.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        {[
          ["9", "yolculuk aşaması"],
          ["19", "müşteri tipi, hepsi bir katmanda"],
          ["15 → 4", "seçenekten alt senaryoya"],
          ["3", "test kartı + halka testi"],
        ].map(([n, t]) => (
          <div key={t} className="rounded-2xl border p-5" style={card}>
            <div className="text-3xl font-extrabold" style={{ ...display, color: C.accent }}>{n}</div>
            <div className="mt-1 text-sm" style={{ color: C.muted }}>{t}</div>
          </div>
        ))}
      </div>
      <nav className="mt-8 flex flex-wrap gap-2">
        {nav.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-white" style={{ borderColor: C.border }}>{label}</a>
        ))}
      </nav>
    </section>
  );
}

/* ---------- Work map ---------- */

function WorkMap() {
  return (
    <Section id="calisma" kicker="Çalışma haritası" title="Şimdiye kadar ne yaptık?" lead="Brifden bugünkü sunuma kadar izlediğimiz yol. Her durak bir çıktı üretti.">
      <ol className="relative grid gap-4 md:grid-cols-7">
        <div aria-hidden className="absolute left-0 right-0 top-6 hidden h-0.5 md:block" style={{ background: `linear-gradient(90deg, ${C.accent}, ${C.ink})` }} />
        {WORK.map((w, i) => (
          <li key={w.step} className="relative flex gap-3 md:block">
            <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 text-sm font-bold" style={{ background: C.surface, borderColor: i === WORK.length - 1 ? C.accent : C.ink }}>
              {i + 1}
            </div>
            <div className="md:mt-3">
              <div className="font-bold">{w.step}</div>
              <p className="mt-1 text-sm leading-snug" style={{ color: C.muted }}>{w.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Journey ---------- */

function Journey() {
  return (
    <Section id="yolculuk" kicker="Müşteri yolculuğu" title="Gösterimden satış sonrasına 9 aşama" lead="Her aşamada hangi izin oluştuğunu, kimliğin hangi seviyede bilindiğini ve bugün ölçülüp ölçülmediğini gösteriyor. “Teyit” olanlar 4 Aralık'ta sorulacak.">
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[980px] grid-cols-9 gap-2">
          {STAGES.map((s) => (
            <div key={s.n} className="flex flex-col rounded-2xl border p-3" style={card}>
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold" style={{ background: C.ink, color: "#fff" }}>{s.n}</span>
                <Chip color={TODAY_LABEL[s.today].color}>{TODAY_LABEL[s.today].label}</Chip>
              </div>
              <div className="mt-3 font-bold leading-tight">{s.name}</div>
              <p className="mt-2 flex-1 text-xs leading-snug" style={{ color: C.muted }}>{s.touch}</p>
              <code className="mt-3 block rounded-md px-1.5 py-1 text-[10px] leading-tight" style={{ background: C.bg }}>{s.events}</code>
              <div className="mt-2 text-[11px] font-semibold" style={{ color: C.accent }}>{s.level}</div>
            </div>
          ))}
          {CROSS.map((x) => (
            <div key={x.name} className="col-span-9 flex items-center gap-3 rounded-xl px-4 py-2 text-sm" style={{ background: C.soft }}>
              <span className="w-16 font-bold">{x.name}</span>
              <span className="h-px flex-1" style={{ background: C.accent }} />
              <span style={{ color: C.muted }}>{x.text}</span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Layers ---------- */

function Layers() {
  return (
    <Section id="katmanlar" kicker="Ölçüm katmanları" title="Ölçmek, kimliği bilmek demek değil" lead="Her müşteri en az bir katmanda ölçülür. Kanıt gücü, “reklam satışı yarattı mı?” sorusuna ne kadar güçlü cevap verdiğini gösterir.">
      <div className="grid gap-3">
        {LAYERS.map((l) => (
          <div key={l.id} className="grid items-center gap-4 rounded-2xl border p-4 sm:grid-cols-[80px_1fr_200px]" style={card}>
            <span className="flex h-12 w-16 items-center justify-center rounded-xl text-lg font-extrabold text-white" style={{ background: l.color, ...display }}>{l.id}</span>
            <div>
              <div className="font-bold">{l.name}</div>
              <p className="text-sm" style={{ color: C.muted }}>{l.text}</p>
            </div>
            <div>
              <div className="text-xs font-semibold" style={{ color: C.muted }}>Nedensellik için kanıt gücü</div>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i <= l.evidence ? l.color : C.border }} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Customer types ---------- */

const TYPE_FILTERS = ["Tümü", "L1", "L2", "L3", "L4", "L5", "A1", "A2", "B1", "B2", "Destek"] as const;

function Types() {
  const [f, setF] = useState<(typeof TYPE_FILTERS)[number]>("Tümü");
  const list = TYPES.filter((t) => f === "Tümü" || t.layers.includes(f as Layer) || t.by.includes(f) || (f.startsWith("B") && t.by.includes("B")));
  return (
    <Section id="tipler" kicker="Kapsam haritası" title="19 müşteri tipi, hiçbiri dışarıda değil" lead="Her satır bir müşterinin yolculuğu: noktalar geçtiği aşamaları gösterir. Bir katmana ya da senaryoya göre süz.">
      <div className="flex flex-wrap gap-2">
        {TYPE_FILTERS.map((x) => (
          <button
            key={x}
            onClick={() => setF(x)}
            className="rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors"
            style={f === x ? { background: C.ink, color: "#fff", borderColor: C.ink } : { borderColor: C.border, background: C.surface }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto rounded-2xl border" style={card}>
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[56px_1fr_300px_150px] gap-3 border-b px-4 py-2 text-xs font-semibold" style={{ borderColor: C.border, color: C.muted }}>
            <span>Tip</span><span>Yolculuk</span>
            <span className="grid grid-cols-9 text-center">{STAGES.map((s) => <span key={s.n}>{s.n}</span>)}</span>
            <span>Katman · kapsayan</span>
          </div>
          {list.map((t) => (
            <div key={t.id} className="grid grid-cols-[56px_1fr_300px_150px] items-center gap-3 border-b px-4 py-2.5 last:border-0" style={{ borderColor: C.border }}>
              <span className="font-bold">{t.id}</span>
              <span className="text-sm">{t.path}</span>
              <span className="relative grid grid-cols-9 items-center">
                <span className="absolute left-[5.5%] right-[5.5%] top-1/2 h-px" style={{ background: C.border }} />
                {STAGES.map((s) => {
                  const on = t.stages.includes(s.n);
                  const lc = layerColor(t.layers[0] ?? "L1");
                  return (
                    <span key={s.n} className="relative flex justify-center">
                      <span className="h-3.5 w-3.5 rounded-full border-2" style={on ? { background: lc, borderColor: lc } : { background: C.surface, borderColor: C.border }} />
                    </span>
                  );
                })}
              </span>
              <span className="flex flex-wrap gap-1">
                {t.layers.map((l) => <Chip key={l} color={layerColor(l)} solid>{l}</Chip>)}
                {t.by.map((b) => <Chip key={b} color={C.ink}>{b}</Chip>)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Scenarios ---------- */

function Scenarios() {
  const [open, setOpen] = useState("A1");
  const sel = SCENARIOS.find((s) => s.id === open)!;
  return (
    <Section id="senaryolar" kicker="Senaryolar" title="Brifin çözümü kontrol grubu, yenilikçi olanlar onu yenmek zorunda" lead="İki ana senaryonun her birinde bir kontrol ve iki alt senaryo var. Bir kutuya tıkla, ayrıntısı açılsın.">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-4">
          {(["A", "B"] as const).map((g) => (
            <div key={g} className="rounded-3xl p-4" style={{ background: g === "A" ? "#E6F4F1" : "#FFF1E8" }}>
              <div className="mb-3 flex items-baseline gap-2 px-1">
                <span className="text-2xl font-extrabold" style={display}>{g}</span>
                <span className="text-sm font-semibold" style={{ color: C.muted }}>{g === "A" ? "Telefon dışında eşleştirme" : "Kişisel kod"}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {SCENARIOS.filter((s) => s.group === g).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setOpen(s.id)}
                    className="rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5"
                    style={{ ...card, borderColor: open === s.id ? C.ink : C.border, borderWidth: open === s.id ? 2 : 1 }}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: s.role === "Kontrol" ? C.muted : C.accent }}>{s.role}</div>
                    <div className="mt-1 font-bold leading-tight">{s.id === "A0" || s.id === "B0" ? "" : `${s.id} · `}{s.name}</div>
                    <p className="mt-2 text-xs leading-snug" style={{ color: C.muted }}>{s.idea}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-3xl border p-6" style={card}>
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: C.accent }}>{sel.group} · {sel.role}</div>
          <h3 className="mt-1 text-2xl font-extrabold" style={display}>{sel.name}</h3>
          <p className="mt-2" style={{ color: C.muted }}>{sel.idea}</p>
          <ol className="mt-5 space-y-2">
            {sel.parts.map((p, i) => (
              <li key={p} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: C.ink }}>{i + 1}</span>
                <span className="text-sm leading-relaxed">{p}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-1.5">
            <span className="mr-1 text-xs font-semibold" style={{ color: C.muted }}>Kapsadığı tipler:</span>
            {sel.covers.map((c) => <Chip key={c} color={C.accent}>{c}</Chip>)}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl p-3 text-sm" style={{ background: "#E6F4F1" }}><b>Güçlü:</b> {sel.plus}</div>
            <div className="rounded-xl p-3 text-sm" style={{ background: "#FDECEC" }}><b>Zayıf:</b> {sel.minus}</div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Scoring ---------- */

function Scoring() {
  const [inno, setInno] = useState(true);
  const rows = useMemo(() => {
    return OPTIONS.map((o) => {
      const base = o.s.reduce((a, b) => a + b, 0);
      const pass = (o.s[1] ?? 0) >= 3 && (o.s[2] ?? 0) >= 3;
      return { ...o, base, total: base + (inno ? o.inno : 0), pass };
    }).sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
  }, [inno]);
  const max = 40;
  return (
    <Section id="puanlama" kicker="Seçim" title="15 seçenek, tek sıralama" lead={`Puanlar nitel ve taslak (1–5). Ölçütler: ${CRITERIA.join(", ")}${inno ? " ve inovasyon" : ""}. Önce uygulanabilirlik eşiği: operasyon ≥ 3 ve güvenlik ≥ 3.`}>
      <div className="mb-5 inline-flex rounded-full border p-1" style={card}>
        {[false, true].map((v) => (
          <button key={String(v)} onClick={() => setInno(v)} className="rounded-full px-4 py-1.5 text-sm font-semibold" style={inno === v ? { background: C.ink, color: "#fff" } : {}}>
            {v ? "İnovasyon dahil" : "İnovasyonsuz"}
          </button>
        ))}
      </div>
      <div className="grid gap-2">
        {rows.map((r) => {
          const color = r.id.startsWith("A") ? "#0F9D8A" : C.accent;
          return (
            <div key={r.id} className="grid grid-cols-[48px_1fr_40px] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[64px_220px_1fr_48px]" style={{ opacity: r.pass ? 1 : 0.45 }}>
              <span className="font-bold">{r.id}</span>
              <span className="truncate">{r.name}{r.pass ? "" : " · eşik altı"}</span>
              <span className="col-span-3 row-start-2 flex h-5 overflow-hidden rounded-md sm:col-span-1 sm:row-start-auto sm:h-6" style={{ background: C.border }}>
                <span style={{ width: `${(r.base / max) * 100}%`, background: color }} />
                {inno ? <span style={{ width: `${(r.inno / max) * 100}%`, background: C.ink }} /> : null}
              </span>
              <span className="text-right font-bold">{r.total}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs" style={{ color: C.muted }}>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: "#0F9D8A" }} /> A seçenekleri</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: C.accent }} /> B seçenekleri</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: C.ink }} /> İnovasyon katkısı</span>
      </div>
      <p className="mt-4 max-w-3xl text-sm" style={{ color: C.muted }}>
        İnovasyon eklendiğinde klasik çözümler (kurallı eşleştirme, form kodu) geriliyor. Bunlar atılmıyor; temel altyapı ve kontrol grubu oluyor.
      </p>
    </Section>
  );
}

/* ---------- Identity graph ---------- */

function IdentityGraph() {
  const N = {
    dev: { x: 90, y: 95, t: "Cihaz #a91" },
    ig: { x: 90, y: 245, t: "IG @kullanici" },
    t1: { x: 230, y: 170, t: "Tel ••41" },
    lead: { x: 230, y: 300, t: "Talep T-1042" },
    adr: { x: 400, y: 70, t: "Adres + soyad" },
    t2: { x: 560, y: 170, t: "Tel ••87" },
    mail: { x: 690, y: 95, t: "E-posta f•@" },
    code: { x: 560, y: 300, t: "Kod P-3XW8Q1" },
    sale: { x: 690, y: 245, t: "Satış N-5531" },
  } as const;
  type K = keyof typeof N;
  const E: [K, K, "k" | "o", string][] = [
    ["dev", "ig", "k", "DM linki"],
    ["dev", "t1", "k", "WhatsApp ref."],
    ["t1", "lead", "k", "form"],
    ["lead", "code", "k", "paylaş"],
    ["code", "sale", "k", "kasada kod"],
    ["t2", "sale", "k", "Nebim"],
    ["mail", "sale", "k", "fatura"],
    ["t1", "adr", "o", "olası"],
    ["adr", "t2", "o", "olası"],
  ];
  return (
    <Section id="graf" kicker="A2 · Kimlik grafiği" title="Kişiyi ve haneyi bir haritada birleştirmek" lead="Kurgusal bir örnek: Ahmet reklamı görür ve talep bırakır, paylaştığı kodla eşi Fatma mağazadan alır. Düz çizgiler kesin, kesikli çizgiler olası bağlar.">
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl border p-3" style={card}>
          <svg viewBox="0 0 780 370" className="h-auto w-full" role="img" aria-label="Kimlik grafiği örneği">
            <ellipse cx="400" cy="200" rx="385" ry="165" fill="#FFF4EF" stroke={C.accent} strokeDasharray="6 6" />
            <text x="400" y="358" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.accent}>HANE (kesin + olası bağlar)</text>
            <ellipse cx="160" cy="200" rx="130" ry="140" fill="#E6F4F1" opacity="0.9" />
            <ellipse cx="625" cy="200" rx="125" ry="140" fill="#E8EEFF" opacity="0.9" />
            <text x="160" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F9D8A">KİŞİ: Ahmet</text>
            <text x="625" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3D6BFF">KİŞİ: Fatma</text>
            {E.map(([a, b, type, label]) => {
              const p = N[a], q = N[b];
              return (
                <g key={`${a}-${b}`}>
                  <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={type === "k" ? C.ink : C.accent} strokeWidth={type === "k" ? 2 : 2} strokeDasharray={type === "o" ? "6 5" : undefined} />
                  <text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} textAnchor="middle" fontSize="11" fill={C.muted}>{label}</text>
                </g>
              );
            })}
            {(Object.keys(N) as K[]).map((k) => (
              <g key={k}>
                <rect x={N[k].x - 62} y={N[k].y - 16} width="124" height="32" rx="16" fill={k === "sale" ? C.ink : "#fff"} stroke={C.ink} strokeWidth="1.5" />
                <text x={N[k].x} y={N[k].y + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={k === "sale" ? "#fff" : C.ink}>{N[k].t}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl border p-5" style={card}>
            <div className="font-bold">Kurallar</div>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm" style={{ color: C.muted }}>
              <li>Kişi kümesi yalnızca kesin bağlarla oluşur.</li>
              <li>Hane kümesi olası bağları da içerir, ayrı satırda raporlanır.</li>
              <li>3'ten fazla kişide görünen telefon anahtar olmaz.</li>
              <li>Büyük kümeler otomatik bölünür ve denetime düşer.</li>
              <li>Her bağın kaynağı ve tarihi saklanır, geri alınabilir.</li>
            </ul>
          </div>
          <pre className="overflow-x-auto rounded-2xl p-4 text-xs leading-relaxed text-white" style={{ background: C.ink }}>{`identity_node (node_id, node_type,
               value_hash, source)
identity_edge (node_a, node_b,
               edge_type -- KESIN|OLASI
               confidence, source)
entity_map    (node_id, person_id,
               household_id)`}</pre>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Code flow ---------- */

function CodeFlow() {
  const steps = [
    ["Üret", "F-7KQ2M9 · 6 karakter + kontrol"],
    ["İlet", "SMS, WhatsApp, DM, sayfa, QR"],
    ["Hatırlat", "Cüzdan kartı, mağaza yakınında"],
    ["Doğrula", "Kasada: geçerli / süresi doldu / kullanıldı"],
    ["Bağla", "Kod ↔ Nebim satış ID"],
    ["İptal", "İade sonrası kod yeniden aktif"],
  ];
  const prefixes = [["F", "Form"], ["S", "Sayfa"], ["D", "DM"], ["Q", "Mağaza QR"], ["P", "Paylaşım"]];
  return (
    <Section id="kod" kicker="Senaryo B · Kod yaşam döngüsü" title="Bir kod, beş kapı, tek kasa">
      <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
        {steps.map(([t, d], i) => (
          <div key={t} className="flex flex-1 items-center gap-2 md:flex-col md:items-stretch">
            <div className="flex-1 rounded-2xl border p-4" style={card}>
              <div className="text-xs font-bold" style={{ color: C.accent }}>{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-1 font-bold">{t}</div>
              <p className="mt-1 text-xs leading-snug" style={{ color: C.muted }}>{d}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold" style={{ color: C.muted }}>Önekler kaynağı söyler:</span>
        {prefixes.map(([p, n]) => (
          <span key={p} className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm" style={card}>
            <b className="font-mono" style={{ color: C.accent }}>{p}-</b>{n}
          </span>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Tests ---------- */

function Tests() {
  const [t, setT] = useState("A");
  const sel = TESTS.find((x) => x.id === t)!;
  return (
    <Section id="testler" kicker="A/B test kartları" title="Her alt senaryo bir testle kanıtlanır" lead="Brifin şablonuyla: hipotez, kontrol, değişken, KPI, veri kaynağı, durdurma kuralı, yorumlama. Tek seferde tek değişken.">
      <div className="flex flex-wrap gap-2">
        {TESTS.map((x) => (
          <button key={x.id} onClick={() => setT(x.id)} className="rounded-full border px-4 py-1.5 text-sm font-semibold" style={t === x.id ? { background: C.ink, color: "#fff", borderColor: C.ink } : { ...card }}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-3xl border p-6" style={card}>
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: C.muted }}>{sel.unit}</div>
          <svg viewBox="0 0 320 210" className="mt-3 h-auto w-full" aria-hidden>
            <circle cx="50" cy="105" r="34" fill={C.ink} />
            <text x="50" y="109" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{sel.id === "A" ? "Kayıtlar" : "Trafik"}</text>
            {sel.arms.map((a, i) => {
              const y = sel.arms.length === 3 ? 40 + i * 65 : 60 + i * 90;
              const color = i === 0 ? C.muted : i === 1 ? C.accent : "#0F9D8A";
              return (
                <g key={a}>
                  <path d={`M84 105 C 130 105, 130 ${y}, 170 ${y}`} fill="none" stroke={color} strokeWidth="3" />
                  <rect x="170" y={y - 20} width="145" height="40" rx="12" fill="#fff" stroke={color} strokeWidth="2" />
                  <text x="242" y={y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill={C.ink}>{a.length > 24 ? `${a.slice(0, 23)}…` : a}</text>
                </g>
              );
            })}
          </svg>
          <ul className="mt-2 space-y-1 text-sm">
            {sel.arms.map((a) => <li key={a}>• {a}</li>)}
          </ul>
        </div>
        <div className="overflow-hidden rounded-3xl border" style={card}>
          {sel.rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[120px_1fr] gap-3 border-b px-5 py-3 text-sm last:border-0" style={{ borderColor: C.border }}>
              <span className="font-bold">{k}</span>
              <span style={{ color: C.muted }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Rings ---------- */

function Rings() {
  const dots = (cx: number, cy: number, seed: number) =>
    Array.from({ length: 26 }, (_, i) => {
      const a = (i * 137.5 + seed) * (Math.PI / 180);
      const r = 18 + ((i * 53 + seed) % 100);
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, inner: r < 55 };
    });
  const Store = ({ cx, label, ad }: { cx: number; label: string; ad: boolean }) => (
    <g>
      <circle cx={cx} cy="140" r="120" fill="none" stroke={C.ink} strokeDasharray="5 5" />
      <circle cx={cx} cy="140" r="55" fill={ad ? `${C.accent}33` : "#fff"} stroke={ad ? C.accent : C.ink} strokeWidth="2" />
      {dots(cx, 140, ad ? 11 : 47).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="3.5" fill={d.inner ? (ad ? C.accent : C.ink) : C.muted} opacity={0.85} />)}
      <rect x={cx - 11} y="129" width="22" height="22" rx="4" fill={C.ink} />
      <text x={cx} y="285" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>{label}</text>
      <text x={cx + 62} y="100" fontSize="11" fill={C.muted}>0–2 km</text>
      <text x={cx + 82} y="40" fontSize="11" fill={C.muted}>2–5 km</text>
    </g>
  );
  return (
    <Section id="halka" kicker="Destek · Mikro bölge testi" title="Gösterimi adres üzerinden satışa bağlamak" lead="Reklam yalnızca test mağazasının 0–2 km çevresinde yayınlanır. Nebim'deki alıcı adresleriyle iç halkanın payı, dış halka, kontrol mağazası ve önceki dönemle karşılaştırılır (fark-içinde-fark). Kişi tanınmadan, tıklamayan müşteri de ölçülür.">
      <div className="rounded-3xl border p-3" style={card}>
        <svg viewBox="0 0 640 300" className="h-auto w-full" role="img" aria-label="Halka testi şeması">
          <Store cx={160} label="Test mağazası · reklam açık" ad />
          <Store cx={480} label="Kontrol mağazası · reklam yok" ad={false} />
        </svg>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["Yarıçap veriyle seçilir", "Havza analizi: alıcıların yarısının oturduğu mesafe."],
          ["Çakışma yok", "Test ve kontrol mağazalarının halkaları başka mağazayla örtüşmez."],
          ["Meta sınırı teyit edilir", "Kaynaklar 1–2 km arası diyor; hesapta denenecek."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border p-4 text-sm" style={card}><b>{t}</b><p className="mt-1" style={{ color: C.muted }}>{d}</p></div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Household hypotheses ---------- */

function Household() {
  return (
    <Section id="hane" kicker="Hipotez" title="Dijitalde erkek, mağazada kadın ağırlığı: hane mi, başka bir şey mi?" lead="Fark tek bir nedenle açıklanmayabilir. Hane etkisini kanıtlamak için rakip açıklamaları da test ediyoruz.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {HYPOTHESES.map((h) => (
          <div key={h.id} className="rounded-2xl border p-4" style={{ ...card, borderColor: h.id === "H1" ? C.accent : C.border, borderWidth: h.id === "H1" ? 2 : 1 }}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold" style={{ color: C.accent }}>{h.id}</span>
              {h.id === "H1" ? <Chip color={C.accent} solid>Ana hipotez</Chip> : null}
            </div>
            <div className="mt-2 font-bold">{h.name}</div>
            <p className="mt-1 text-sm" style={{ color: C.muted }}>Test: {h.test}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- KPI tree ---------- */

function Kpis() {
  return (
    <Section id="kpi" kicker="KPI ağacı" title="Bir ana metrik, yedi dal">
      <div className="mx-auto max-w-md rounded-2xl p-5 text-center text-white" style={{ background: C.ink }}>
        <div className="text-xs font-semibold uppercase tracking-wider opacity-70">Ana metrik</div>
        <div className="mt-1 text-lg font-extrabold" style={display}>Doğrulanmış dijital katkılı net satış</div>
        <div className="mt-1 text-sm opacity-80">her zaman ölçüm kapsamıyla birlikte</div>
      </div>
      <div className="mx-auto h-6 w-px" style={{ background: C.ink }} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_TREE.map((g) => (
          <div key={g.group} className="rounded-2xl border-t-4 p-4" style={{ ...card, borderTopColor: g.color, borderLeft: `1px solid ${C.border}`, borderRight: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
            <div className="font-bold">{g.group}</div>
            <ul className="mt-2 space-y-1 text-sm" style={{ color: C.muted }}>
              {g.items.map((i) => <li key={i}>• {i}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm" style={{ color: C.muted }}>Her KPI pay, payda, veri kaynağı ve kanıt seviyesiyle (L1–L5) tanımlı. Bütçe kapsam dışında olduğu için maliyet metriği yok.</p>
    </Section>
  );
}

/* ---------- Schema ---------- */

function Schema() {
  return (
    <Section id="veri" kicker="Veri modeli" title="Altta ne çalışıyor?" lead="Olaylar, kimlik grafiği, kodlar ve Nebim satışları dört ortak anahtarla birleşir: tarih, mağaza, kreatif, kişi / hane.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SCHEMA.map((s) => (
          <div key={s.table} className="overflow-hidden rounded-2xl border" style={card}>
            <div className="flex items-center justify-between px-4 py-2 text-white" style={{ background: C.ink }}>
              <code className="text-sm font-bold">{s.table}</code>
            </div>
            <ul className="px-4 py-3 font-mono text-xs leading-6">
              {s.fields.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <div className="border-t px-4 py-2 text-xs" style={{ borderColor: C.border, color: C.muted }}>{s.note}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Risks ---------- */

function Risks() {
  const lv = ["Düşük", "Orta", "Yüksek"];
  const bg = (p: number, i: number) => {
    const s = p + i;
    return s >= 4 ? "#FDECEC" : s >= 2 ? "#FFF6E5" : "#E6F4F1";
  };
  return (
    <Section id="risk" kicker="Risk ve KVKK" title="Olasılık × etki (taslak)" lead="Kırmızı işaretliler önerilmez. Diğerleri koşullarıyla: hash, açık rıza, aydınlatma metni, ayrı raporlama.">
      <div className="overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-[90px_1fr_1fr_1fr] gap-2">
          <span />
          {lv.map((l) => <span key={l} className="text-center text-xs font-bold" style={{ color: C.muted }}>Etki: {l}</span>)}
          {[2, 1, 0].map((p) => (
            <div key={p} className="contents">
              <span className="flex items-center text-xs font-bold" style={{ color: C.muted }}>Olasılık: {lv[p]}</span>
              {[0, 1, 2].map((i) => (
                <div key={i} className="min-h-[92px] rounded-xl p-2" style={{ background: bg(p, i) }}>
                  {RISKS.filter((r) => r.p === p && r.i === i).map((r) => (
                    <div key={r.name} className="mb-1.5 rounded-lg bg-white px-2 py-1 text-xs font-medium" style={r.avoid ? { color: "#C0392B", border: "1px solid #E5484D" } : {}}>
                      {r.avoid ? "✕ " : ""}{r.name}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Roadmap ---------- */

function Roadmap() {
  const st = {
    done: { label: "Tamam", bg: "#E6F4F1", c: "#0F9D8A" },
    now: { label: "Şu an", bg: C.accent, c: "#fff" },
    next: { label: "Sırada", bg: "#FFF6E5", c: "#B7791F" },
    later: { label: "Sonra", bg: C.bg, c: C.muted },
  } as const;
  return (
    <Section id="yol" kicker="Yol haritası" title="Adım 0'dan karara">
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROADMAP.map((r) => (
          <li key={r.n} className="rounded-2xl border p-4" style={{ ...card, borderColor: r.state === "now" ? C.accent : C.border, borderWidth: r.state === "now" ? 2 : 1 }}>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-extrabold" style={display}>{r.n}</span>
              <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: st[r.state].bg, color: st[r.state].c }}>{st[r.state].label}</span>
            </div>
            <div className="mt-2 font-bold">{r.name}</div>
            <p className="mt-1 text-sm" style={{ color: C.muted }}>{r.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Questions ---------- */

function Questions() {
  return (
    <Section id="sorular" kicker="4 Aralık" title="Tahmin etmek yerine soruyoruz" lead="Planın yönünü belirleyecek altı soru. Ayrıntılı veri talebi toplantıdan sonra yazılı gönderilecek.">
      <ol className="grid gap-3 md:grid-cols-2">
        {QUESTIONS.map((q, i) => (
          <li key={q} className="flex gap-4 rounded-2xl border p-5" style={card}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: C.accent }}>{i + 1}</span>
            <span className="leading-relaxed">{q}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
