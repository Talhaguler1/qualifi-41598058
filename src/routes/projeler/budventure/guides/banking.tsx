import { createFileRoute } from "@tanstack/react-router";
import { Guide, guideHead, type GuideData } from "./-Guide";

const g: GuideData = {
  slug: "banking",
  kicker: "Practical guide",
  title: "Money in Türkiye: bank account, tax number and euros to lira",
  lead: "Your grant arrives in euros, but rent, groceries and transport are paid in lira. Whether you open a Turkish account or use your home card, a few things help you lose less money along the way. This is general information, not financial advice.",
  facts: [
    { label: "EUR → TRY", value: "₺55.61", note: "TCMB indicative selling rate, 27 Nov 2026. Rates change daily." },
    { label: "Usually needed for an account", value: "Tax number", note: "Free, issued by the Revenue Administration." },
    { label: "Context: lira prices", value: "+29.77%", note: "Annual inflation, October 2026 (TÜİK). Plan for rising prices." },
  ],
  sections: [
    {
      title: "Opening a Turkish bank account",
      steps: [
        <><strong>Get a tax number</strong> (vergi kimlik numarası). It is free: apply at a tax office with your passport, or online. The details must match your passport as recorded at entry. Before you have a residence permit, banks and offices often accept it as your ID number.</>,
        <><strong>Collect the documents</strong> banks commonly ask for: passport, student certificate, tax number or residence permit card, a Turkish phone number for SMS codes, and sometimes proof of address (dorm certificate or rental contract).</>,
        <><strong>Ask at a branch.</strong> Requirements differ between banks and even between branches. Some want your residence permit first; others accept the tax number or your residence permit application.</>,
      ],
    },
    {
      title: "Euros to lira: things to compare",
      bullets: [
        "The rate you actually get, compared with the official rate of the day.",
        "Fees from your home bank for card payments and cash withdrawals abroad.",
        "Fees charged by the ATM, and the option to pay in lira rather than in your home currency when a terminal offers both.",
        "With lira prices rising every month, many students change money in smaller amounts as they need it. Whether that suits you depends on your situation.",
      ],
    },
    {
      title: "How Budventure helps",
      body: <p>Enter your funding in euros and the rate you actually get. Budventure keeps every expense in lira with the rate of that day, applies a monthly price-rise assumption you can change, and shows what is left in both currencies.</p>,
    },
  ],
  sources: [
    ["Sabancı University: obtaining a tax number", "https://iro.sabanciuniv.edu/en/how-obtain-tax-id"],
    ["İstinye University: how to open a student bank account in Türkiye (PDF)", "https://international.istinye.edu.tr/sites/international.istinye.edu.tr/files/docs/2025-04/How%20to%20Open%20a%20Student%20Bank%20Account%20in%20T%C3%BCrkiye.pdf"],
    ["Expat.com: opening a bank account in Turkey", "https://www.expat.com/en/guide/middle-east/turkey/11049-opening-a-bank-account-in-turkey.html"],
    ["TCMB indicative exchange rates, 27 Nov 2026", "https://www.turkiye.gov.tr/doviz-kurlari"],
    ["TÜİK consumer prices, October 2026 (news report)", "https://www.capital.com.tr/haberler/tum-haberler/tuik-2026-yili-ekim-ayi-enflasyon-rakamlarini-acikladi"],
  ],
};

export const Route = createFileRoute("/projeler/budventure/guides/banking")({
  head: () => guideHead("banking", "Bank account and money in Türkiye for exchange students (2026)", "Tax number, documents for a Turkish bank account, and what to compare when you turn euros into lira. A practical guide for exchange students, not financial advice."),
  component: () => <Guide g={g} />,
});
