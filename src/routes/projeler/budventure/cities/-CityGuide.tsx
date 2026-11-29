import type { CSSProperties } from "react";
import { projectHead } from "@/components/projeler/ProjectPage";
import { GUIDES, seoExtras } from "../guides/-Guide";

/** Shared Budventure city cost guide. Files starting with "-" are not routes. Figures mirror the app (dist/model.js, assets/SOURCES.md). */
export const RATE = 55.61; // TCMB indicative EUR selling rate, 27 Nov 2026

export type CityRow = { item: string; amount: number; note: string; estimate: boolean };
export type CityGuideData = {
  name: string;
  intro: string;
  dorm: CityRow;
  shared: CityRow;
  food: CityRow;
  transport: CityRow;
  phone: CityRow;
  fun: CityRow;
  personal: CityRow;
  transitCard: { item: string; amount: string; note: string };
  tip: string;
  sources: [string, string][];
};

export const COMMON_SOURCES: [string, string][] = [
  ["TCMB indicative exchange rates, 27 Nov 2026 (via turkiye.gov.tr)", "https://www.turkiye.gov.tr/doviz-kurlari"],
  ["TÜİK consumer prices, October 2026 (annual 29.77%), news report", "https://www.capital.com.tr/haberler/tum-haberler/tuik-2026-yili-ekim-ayi-enflasyon-rakamlarini-acikladi"],
  ["Göç İdaresi: document fees and charges", "https://www.goc.gov.tr/belge-bedeli-ve-harc-miktari"],
  ["METU International Students Office: residence permit (students pay only the card fee)", "https://iso.metu.edu.tr/tr/oturum-izni"],
  ["2026 GSS premiums", "https://prozon.net/sirkuler/2026-yili-odenecek-genel-saglik-sigortasi-primleri/"],
  ["IMEI registration fee 2026", "https://shiftdelete.net/imei-kayit-ucreti"],
  ["Private dorm prices 2026", "https://bigpara.hurriyet.com.tr/haberler/ekonomi-haberleri/ogrenci-illerinde-2026-ozel-yurt-tarifesi-8-bin-ila-80-bin-tl-arasinda_ID102235819/"],
  ["Average rents by city, Endeksa August 2026 (news report)", "https://www.haber3.com/foto-galeri/haber/turkiyenin-kira-ortalamasi-alindi-iste-il-il-konut-kiralari-ile-en-ucuz-ve-en-pahali-illerimiz-galeri-6264576"],
  ["TÜRK-İŞ food basket, October 2026 (news report)", "https://www.sozcu.com.tr/ekim-ayinda-aclik-siniri-38-bin-lirayi-asti-p374248"],
  ["SIM card prices for visitors, 2026", "https://www.traveltomtom.net/destinations/europe/turkey/turkey-sim-card-for-tourists"],
];

export const PHONE: CityRow = { item: "Phone (prepaid package)", amount: 800, note: "No reliable single source.", estimate: true };
export const PERSONAL = (amount: number): CityRow => ({ item: "Personal (toiletries, laundry, small things)", amount, note: "No reliable single source.", estimate: true });
export const FUN = (amount: number, note = "No reliable single source. Depends most on lifestyle."): CityRow => ({ item: "Going out and activities", amount, note, estimate: true });

export function cityHead(name: string, slug: string) {
  const title = `Cost of living in ${name} for exchange students (2026) | Budventure`;
  const desc = `Monthly student costs in ${name} in Turkish lira and euros: dorm or shared flat, food, transport, phone and fun, plus arrival costs like the residence permit card, health insurance and IMEI registration. With sources.`;
  const base = projectHead(title, desc), extra = seoExtras(`/projeler/budventure/cities/${slug}`);
  return { meta: [...base.meta, ...extra.meta], links: extra.links };
}

const tl = (n: number) => "₺" + Math.round(n).toLocaleString("en-US");
const eur = (n: number) => "€" + Math.round(n / RATE).toLocaleString("en-US");
const ink = "#1c1d2d", green = "#3a8456", muted = "#4d4e63", border = "#ece4cc", sun = "#fff4d1";
const display: CSSProperties = { fontFamily: "ui-rounded, 'Segoe UI Variable Display', 'Onest Variable', system-ui, sans-serif", letterSpacing: "-0.02em" };
const CITIES: [string, string][] = [["İstanbul", "istanbul"], ["Ankara", "ankara"], ["İzmir", "izmir"], ["Eskişehir", "eskisehir"], ["Antalya", "antalya"]];

export function CityGuide({ city: c }: { city: CityGuideData }) {
  const rows = [c.dorm, c.shared, c.food, c.transport, c.phone, c.fun, c.personal];
  const fixed = c.transport.amount + c.phone.amount;
  const flexible = (f: number) => (c.food.amount + c.fun.amount + c.personal.amount) * f;
  const plans = [
    { name: "Budget Saver in a dorm", total: (c.dorm.amount + fixed + flexible(0.76)) * 1.1 },
    { name: "Student Lifestyle in a shared flat", total: (c.shared.amount + fixed + flexible(1)) * 1.1 },
  ];
  const arrival = [
    { item: "Residence permit card", amount: "₺964", note: "Card fee for 2026. Students are exempt from the residence permit fee (harç). Needed for stays over 90 days." },
    { item: "Health insurance (GSS for foreign students)", amount: "₺1,321.20 / month", note: "2026 premium. Apply within 3 months of enrolment. Some exchange students must use private insurance instead: ask your host university." },
    { item: "IMEI registration for a phone from abroad", amount: "₺54,258", note: "Only if you bring a phone from abroad and stay longer than about 120 days. 2026 fee. After about 120 days an unregistered phone from abroad is blocked on Turkish networks." },
    { item: "Local SIM starter pack", amount: "about ₺1,000–1,800", note: "Reported 2026 prices for starter and tourist packs. Estimate." },
    c.transitCard,
  ];
  return (
    <main lang="en" className="min-h-screen" style={{ background: "#fffdf6", color: ink, fontFamily: "'Onest Variable', system-ui, sans-serif" }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a href="/projeler/budventure" aria-label="Budventure">
          <img src="/projeler/budventure/logo.png" alt="Budventure" className="h-12 w-auto" width={480} height={320} />
        </a>
        <a href="/projeler/budventure/app/index.html" className="rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "#4c9d68" }}>
          Try the Budventure demo
        </a>
      </header>

      <article className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <p className="text-sm font-semibold" style={{ color: green }}>City guide · Updated November 2026</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl" style={display}>
          What does a semester in {c.name} cost an exchange student?
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed" style={{ color: muted }}>{c.intro}</p>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {plans.map((p) => (
            <div key={p.name} className="rounded-2xl border p-6" style={{ borderColor: border, background: "#fff" }}>
              <p className="text-sm font-semibold" style={{ color: muted }}>{p.name} <span className="ml-1 rounded-full px-2 py-0.5 text-xs" style={{ background: sun }}>Estimate</span></p>
              <p className="mt-2 text-4xl font-extrabold" style={{ ...display, color: green }}>{tl(p.total)}<span className="text-lg font-semibold" style={{ color: muted }}> / month</span></p>
              <p className="mt-1" style={{ color: muted }}>≈ {eur(p.total)} at ₺{RATE} per euro, including a 10% emergency reserve</p>
            </div>
          ))}
          <p className="text-sm sm:col-span-2" style={{ color: muted }}>
            Includes housing, food, transport, phone, going out, personal costs and a 10% reserve. Excludes health insurance and the one-off arrival costs further down.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl" style={display}>Monthly costs, one student</h2>
          <p className="mt-2" style={{ color: muted }}>November 2026 prices. "Estimate" marks figures without a reliable single source.</p>
          <div className="mt-5 overflow-x-auto rounded-2xl border" style={{ borderColor: border, background: "#fff" }}>
            <table className="w-full min-w-[560px] text-left text-sm sm:text-base">
              <thead>
                <tr style={{ background: sun }}>
                  <th className="p-3 font-semibold">Item</th>
                  <th className="p-3 text-right font-semibold">Lira</th>
                  <th className="p-3 text-right font-semibold">Euro</th>
                  <th className="p-3 font-semibold">Basis</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.item} className="border-t align-top" style={{ borderColor: border }}>
                    <td className="p-3 font-semibold">{r.item}{r.estimate ? <span className="ml-2 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: sun, color: muted }}>Estimate</span> : null}</td>
                    <td className="p-3 text-right font-semibold tabular-nums">{tl(r.amount)}</td>
                    <td className="p-3 text-right tabular-nums" style={{ color: muted }}>{eur(r.amount)}</td>
                    <td className="p-3" style={{ color: muted }}>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm" style={{ color: muted }}>
            The two plans above use the dorm or the shared flat (not both). Budget Saver spends about a quarter less on food, going out and personal items.
          </p>
          <p className="mt-3 rounded-2xl p-4 text-sm leading-relaxed" style={{ background: sun }}><strong>Local tip:</strong> {c.tip}</p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl" style={display}>One-off costs when you arrive</h2>
          <div className="mt-5 grid gap-3">
            {arrival.map((a) => (
              <div key={a.item} className="flex flex-col gap-1 rounded-2xl border p-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6" style={{ borderColor: border, background: "#fff" }}>
                <div>
                  <p className="font-semibold">{a.item}</p>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: muted }}>{a.note}</p>
                </div>
                <p className="shrink-0 text-lg font-extrabold sm:text-right" style={{ color: green }}>{a.amount}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm" style={{ color: muted }}>Official fees usually change every January. Check with your host university's international office before you pay.</p>
        </section>

        <section className="mt-12 rounded-3xl p-7 sm:p-10" style={{ background: ink, color: "#fff" }}>
          <h2 className="text-2xl font-extrabold sm:text-3xl" style={display}>Turn this into your own daily budget</h2>
          <p className="mt-3 max-w-2xl leading-relaxed" style={{ color: "#fff6dc" }}>
            Budventure takes your grant in euros, your housing and dates, sets aside rent and arrival costs, and estimates how much you can spend each day in lira. Free, no account, and your data stays on your phone.
          </p>
          <a href="/projeler/budventure/app/index.html" className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: "#ffcc4d", color: ink }}>
            Try the Budventure demo
          </a>
        </section>

        <nav className="mt-12" aria-label="Practical guides">
          <h2 className="text-xl font-extrabold" style={display}>Practical guides</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {GUIDES.map(([slug, label]) => (
              <a key={slug} href={`/projeler/budventure/guides/${slug}`} className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: border, background: sun }}>{label}</a>
            ))}
          </div>
        </nav>

        <nav className="mt-10" aria-label="Other city guides">
          <h2 className="text-xl font-extrabold" style={display}>Other city guides</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {CITIES.filter(([n]) => n !== c.name).map(([n, slug]) => (
              <a key={slug} href={`/projeler/budventure/cities/${slug}`} className="rounded-full border px-4 py-2 text-sm font-semibold" style={{ borderColor: border, background: "#fff" }}>{n}</a>
            ))}
          </div>
        </nav>

        <section className="mt-12">
          <h2 className="text-xl font-extrabold" style={display}>Sources</h2>
          <ul className="mt-3 grid gap-2 text-sm" style={{ color: muted }}>
            {[...c.sources, ...COMMON_SOURCES].map(([label, href]) => (
              <li key={href}><a href={href} className="underline" rel="noopener noreferrer" target="_blank">{label}</a></li>
            ))}
          </ul>
          <p className="mt-6 text-sm" style={{ color: muted }}>
            Budventure is a budgeting tool, not financial advice. Figures are estimates for planning and will change with prices and exchange rates. A QualiFi Lab project in development.
          </p>
        </section>
      </article>
    </main>
  );
}
