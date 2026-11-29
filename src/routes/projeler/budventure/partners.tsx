import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { projectHead } from "@/components/projeler/ProjectPage";

const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Budventure%20partners";
const ink = "#1c1d2d", green = "#3a8456", muted = "#4d4e63", border = "#ece4cc", sun = "#fff4d1";
const display: CSSProperties = { fontFamily: "ui-rounded, 'Segoe UI Variable Display', 'Onest Variable', system-ui, sans-serif", letterSpacing: "-0.02em" };

type Copy = {
  lang: "tr" | "en";
  kicker: string;
  title: string;
  lead: string;
  whoTitle: string;
  who: string[];
  whereTitle: string;
  where: [string, string, string][];
  privacyTitle: string;
  privacy: string[];
  pilotTitle: string;
  pilot: string;
  stage: string;
  cta: string;
};

const TR: Copy = {
  lang: "tr",
  kicker: "Kurumlar için · Taslak",
  title: "Türkiye'ye gelen değişim öğrencilerine, ihtiyaç duydukları anda ulaşmayı birlikte deneyelim",
  lead: "Budventure, Türkiye'ye gelen Erasmus ve değişim öğrencilerinin euro hibesini lira bütçesine çeviren ücretsiz bir uygulama. Banka hesabı, telefon hattı, ulaşım kartı ve yurt gibi kararlar gelişin ilk haftalarında veriliyor. Planımız: yerel kurumların bu anda, öğrencinin bütçe planının içinde, açıkça "Sponsored" etiketli tekliflerle yer alması.",
  whoTitle: "Kimler için",
  who: ["Öğrenci hesabı sunan bankalar", "GSM operatörleri", "Özel yurtlar ve ev bulma platformları", "Dil okulları", "Öğrenci indirimi sunan kafe ve restoranlar"],
  whereTitle: "Uygulamada nerede görünecek? (planlanan)",
  where: [
    ["Geliş görevleri", "SIM kartı ya da banka gibi bir görevin yanında, ilgili öğrenci teklifi", "GSM, banka"],
    ["Plan adımı", "Konut seçerken öğrenci yurtları", "Yurtlar"],
    ["Ana ekran", "Simit'in önerileri: günlük bütçeye uyan yerler", "Kafe, restoran"],
    ["Profil", "Başlangıç dil kursları", "Dil okulları"],
  ],
  privacyTitle: "Gizlilik ilkesi",
  privacy: [
    "Öğrencinin verisi cihazında kalır. Budventure'ın sunucusunda kişisel veri tutulmaz.",
    "Hangi teklifin gösterileceğine cihaz içinde karar verilecek (şehir, konut tipi, geliş görevi).",
    "Kurumlar yalnızca toplu ve anonim sayılar görecek: gösterim, tıklama, şehir toplamı.",
    "Her sponsor kartı açıkça \"Sponsored\" olarak işaretlenecek ve bütçe hesabını etkilemeyecek.",
  ],
  pilotTitle: "Pilot",
  pilot: "Bahar 2027 döneminde az sayıda kurumla pilot yapmayı planlıyoruz. Paket ve koşullar pilot sonuçlarına ve gerçek kullanım verisine göre belirlenecek.",
  stage: "Budventure geliştirme aşamasında bir QualiFi Lab projesidir. Şu an kullanıcı, müşteri ya da ortaklık iddiamız yok.",
  cta: "Pilot için yazın",
};

const EN: Copy = {
  lang: "en",
  kicker: "For organisations · Draft",
  title: "Let's try reaching exchange students arriving in Türkiye, right when they need you",
  lead: "Budventure is a free app that turns an Erasmus or exchange student's euro grant into a lira budget. Decisions about a bank account, a phone line, a transport card or housing are made in the first weeks after arrival. Our plan: local organisations appear at that moment, inside the student's budget plan, with offers clearly labelled "Sponsored".",
  whoTitle: "Who it is for",
  who: ["Banks with student accounts", "Mobile operators", "Student residences and housing platforms", "Language schools", "Cafés and restaurants with student discounts"],
  whereTitle: "Where partners would appear in the app (planned)",
  where: [
    ["Arrival quests", "A relevant student offer next to a task such as the SIM card or banking", "Mobile operators, banks"],
    ["Plan", "Student residences when choosing housing", "Residences"],
    ["Home screen", "Simit's picks: places that fit today's budget", "Cafés, restaurants"],
    ["Profile", "Beginner Turkish courses", "Language schools"],
  ],
  privacyTitle: "Privacy rule",
  privacy: [
    "Student data stays on the student's device. Budventure keeps no personal data on a server.",
    "Which offer to show will be decided on the device (city, housing type, arrival task).",
    "Partners will only see anonymous totals: impressions, clicks and city totals.",
    "Every partner card will be clearly labelled \"Sponsored\" and will never change the budget calculation.",
  ],
  pilotTitle: "Pilot",
  pilot: "We plan a small pilot with a few organisations in the spring 2027 semester. Packages and terms will follow from the pilot and real usage data.",
  stage: "Budventure is a QualiFi Lab project in development. We do not claim any users, customers or partners yet.",
  cta: "Ask about the pilot",
};

export const Route = createFileRoute("/projeler/budventure/partners")({
  head: () => ({
    ...projectHead("Budventure for partners | Kurumlar için", "Reach Erasmus and exchange students arriving in Türkiye with context-aware, privacy-first offers. Türkiye'ye gelen değişim öğrencilerine gizlilik öncelikli tekliflerle ulaşın."),
    links: [{ rel: "icon", href: "/projeler/budventure/logo.png", type: "image/png" }],
  }),
  component: Partners,
});

function Block({ c }: { c: Copy }) {
  return (
    <section id={c.lang} lang={c.lang} className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <p className="text-sm font-semibold" style={{ color: green }}>{c.kicker}</p>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl" style={display}>{c.title}</h2>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed" style={{ color: muted }}>{c.lead}</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border p-6" style={{ borderColor: border, background: "#fff" }}>
          <h3 className="text-xl font-extrabold" style={display}>{c.whoTitle}</h3>
          <ul className="mt-3 grid list-disc gap-1 pl-5" style={{ color: muted }}>{c.who.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
        <div className="rounded-2xl border p-6" style={{ borderColor: border, background: sun }}>
          <h3 className="text-xl font-extrabold" style={display}>{c.privacyTitle}</h3>
          <ul className="mt-3 grid list-disc gap-1 pl-5" style={{ color: ink }}>{c.privacy.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </div>

      <h3 className="mt-10 text-2xl font-extrabold" style={display}>{c.whereTitle}</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {c.where.map(([place, what, who]) => (
          <div key={place} className="rounded-2xl border p-5" style={{ borderColor: border, background: "#fff" }}>
            <p className="font-semibold">{place}</p>
            <p className="mt-1 text-sm" style={{ color: muted }}>{what}</p>
            <p className="mt-2 text-sm font-semibold" style={{ color: green }}>{who}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 text-sm" style={{ color: muted }}>{c.stage}</p>
      <div className="mt-4 rounded-3xl p-7 sm:p-10" style={{ background: ink, color: "#fff" }}>
        <h3 className="text-2xl font-extrabold" style={display}>{c.pilotTitle}</h3>
        <p className="mt-3 max-w-2xl leading-relaxed" style={{ color: "#fff6dc" }}>{c.pilot}</p>
        <a href={MAIL} className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold" style={{ background: "#ffcc4d", color: ink }}>{c.cta}</a>
      </div>
    </section>
  );
}

function Partners() {
  return (
    <main className="min-h-screen" style={{ background: "#fffdf6", color: ink, fontFamily: "'Onest Variable', system-ui, sans-serif" }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a href="/projeler/budventure" aria-label="Budventure">
          <img src="/projeler/budventure/logo.png" alt="Budventure" className="h-12 w-auto" width={480} height={320} />
        </a>
        <nav className="flex gap-2 text-sm font-semibold" aria-label="Language / Dil">
          <a href="#tr" className="rounded-full border px-3 py-1" style={{ borderColor: border }} lang="tr">Türkçe</a>
          <a href="#en" className="rounded-full border px-3 py-1" style={{ borderColor: border }} lang="en">English</a>
        </nav>
      </header>
      <h1 className="sr-only">Budventure: kurumlar için / for partners</h1>
      <Block c={TR} />
      <hr className="mx-auto max-w-5xl" style={{ borderColor: border }} />
      <Block c={EN} />
      <p className="mx-auto max-w-5xl px-5 pb-16 text-sm sm:px-8" style={{ color: muted }}>
        <a href="/projeler/budventure/app/index.html" className="underline">Demo</a> · <a href="/projeler/budventure" className="underline">Budventure</a>
      </p>
    </main>
  );
}
