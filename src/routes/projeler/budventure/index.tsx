import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { GUIDES, seoExtras } from "./guides/-Guide";

const CITY_LINKS: [string, string][] = [["İstanbul", "istanbul"], ["Ankara", "ankara"], ["İzmir", "izmir"], ["Eskişehir", "eskisehir"], ["Antalya", "antalya"]];

function MoreLinks() {
  const pill = "rounded-full border px-4 py-2 text-sm font-semibold";
  return (
    <section lang="en" className="px-5 pb-16 sm:px-8" style={{ background: theme.bg, color: theme.fg }} aria-label="Free guides">
      <div className="mx-auto max-w-6xl border-t pt-10" style={{ borderColor: theme.border }}>
        <h2 className="text-2xl font-extrabold" style={{ fontFamily: theme.display }}>Free guides for students coming to Türkiye</h2>
        <p className="mt-2 text-sm" style={{ color: theme.muted }}>City costs</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CITY_LINKS.map(([n, s]) => <a key={s} href={`/projeler/budventure/cities/${s}`} className={pill} style={{ borderColor: theme.border, background: theme.surface }}>{n}</a>)}
        </div>
        <p className="mt-5 text-sm" style={{ color: theme.muted }}>Arrival and money</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {GUIDES.map(([s, label]) => <a key={s} href={`/projeler/budventure/guides/${s}`} className={pill} style={{ borderColor: theme.border, background: theme.surface }}>{label}</a>)}
        </div>
        <p className="mt-6 text-sm" style={{ color: theme.muted }}>
          Organisations: <a href="/projeler/budventure/partners" className="font-semibold underline">Budventure for partners (TR/EN)</a>
        </p>
      </div>
    </section>
  );
}

const TITLE = "Budventure | Budget your exchange semester in Türkiye";
const DESC = "Budventure helps Erasmus and exchange students coming to Türkiye plan their budget automatically and manage their money well. A QualiFi Lab project.";
const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Budventure";

const theme: ProjectTheme = {
  bg: "#fffdf6",
  fg: "#1c1d2d",
  muted: "#4d4e63",
  surface: "#ffffff",
  accent: "#4c9d68",
  accentFg: "#ffffff",
  ink: "#3a8456",
  border: "#ece4cc",
  display: "ui-rounded, 'Segoe UI Variable Display', 'Onest Variable', system-ui, sans-serif",
  body: "'Onest Variable', system-ui, sans-serif",
};

export const Route = createFileRoute("/projeler/budventure/")({
  head: () => {
    const base = projectHead(TITLE, DESC), extra = seoExtras("/projeler/budventure");
    return { meta: [...base.meta, ...extra.meta], links: extra.links };
  },
  component: () => (
    <>
    <ProjectPage
      theme={theme}
      content={{
        lang: "en",
        logo: <img src="/projeler/budventure/logo.png" alt="Budventure" className="h-12 w-auto sm:h-14" width={480} height={320} />,
        kind: "Student app",
        stage: "Stage 0: adapting the MVP to Türkiye",
        title: "Your exchange semester in Türkiye, budgeted for you.",
        lead: "Your grant arrives in euros, your rent and coffee are paid in lira, and prices move every month. Budventure turns your plan into a daily amount you can safely spend, and keeps it up to date as you go.",
        problemTitle: "The problem",
        problem: [
          "Exchange students plan with a fixed grant in EUR while costs in Türkiye change with the exchange rate and inflation.",
          "Surprise costs hit in the first weeks: residence permit fees, health insurance, a local SIM, and registering a foreign phone (IMEI).",
          "Most budgeting apps are built for locals with salaries, not for a five-month stay with a fixed amount of money.",
        ],
        stepsTitle: "How it works",
        steps: [
          { title: "Tell us your plan", text: "City, dates, housing and lifestyle. Budventure estimates monthly costs and shows any funding gap straight away." },
          { title: "Get a safe daily amount", text: "Rent, transport and an emergency reserve are set aside first. What is left becomes your daily allowance." },
          { title: "Log, learn, adjust", text: "Add expenses in seconds. Your forecast updates from your own spending, not from averages." },
        ],
        sidesTitle: "Who it is for",
        sides: [
          { title: "Incoming students", points: ["Erasmus and exchange students coming to Türkiye", "A plan before arrival and a daily guide once here", "Your data stays on your phone"] },
          { title: "Universities and local partners", points: ["International offices can include it in their welcome information", "Banks, mobile operators, housing and student-friendly places can reach new arrivals", "Partners would only see anonymous totals, never personal data"] },
        ],
        differenceTitle: "What makes it different",
        difference: [
          { title: "Built for Türkiye", text: "EUR to TRY, local price changes and Türkiye-specific costs like IMEI registration and residence permits." },
          { title: "Private by design", text: "Profiles, expenses and receipts stay on your device. No account is needed to start." },
          { title: "A number you can use", text: "Not charts to study, but one daily amount that tells you what you can spend today." },
          { title: "Made for a semester", text: "Planned around a fixed stay with a start and end date, not a monthly salary." },
        ],
        roadmapTitle: "Roadmap",
        roadmap: [
          { phase: "Stage 0", title: "Türkiye edition", text: "Lira, exchange rates, city costs and student interviews.", current: true },
          { phase: "Stage 1", title: "Spring 2027 launch", text: "Installable app, first universities and student networks." },
          { phase: "Stage 2", title: "Partners and premium", text: "Local offers from partners and optional premium features." },
          { phase: "Stage 3", title: "Fall 2027", text: "More cities and universities ahead of the autumn intake." },
        ],
        demo: {
          label: "Try the demo",
          href: "/projeler/budventure/app/index.html?new=1",
          note: "An early interactive demo, guided by Simit the cat. Your data stays in your browser.",
        },
        cta: { title: "Coming to Türkiye, or welcoming students?", text: "Students, international offices and local partners: write to us and help shape the first version.", label: "Get in touch", href: MAIL },
      }}
    />
    <MoreLinks />
    </>
  ),
});
