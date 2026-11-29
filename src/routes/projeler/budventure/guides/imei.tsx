import { createFileRoute } from "@tanstack/react-router";
import { Guide, guideHead, type GuideData } from "./-Guide";

const g: GuideData = {
  slug: "imei",
  kicker: "Practical guide",
  title: "Bringing your phone to Türkiye: IMEI registration explained",
  lead: "A phone bought abroad works with a Turkish SIM card for a limited time. After about 120 days it is blocked on Turkish networks unless its IMEI is registered, and registration is expensive. Here is how to decide what to do before you arrive.",
  facts: [
    { label: "Usual grace period with a Turkish SIM", value: "120 days", note: "Usually counted from your entry date." },
    { label: "Registration fee (2026)", value: "₺54,258", note: "≈ €976 at ₺55.61 per euro." },
    { label: "Using your home SIM only", value: "Not affected", note: "Roaming on your home SIM is a separate matter." },
  ],
  sections: [
    {
      title: "Do you need to register?",
      bullets: [
        "Staying 120 days or less? You can usually use your phone with a Turkish SIM without registering it.",
        "Staying longer and want a Turkish line on your own phone? You need to register it, or the line will stop working on that phone after about 120 days.",
        "Some students use a cheaper phone bought in Türkiye for their Turkish SIM instead. Compare the fee with the price of a local phone before deciding.",
        "News reports in 2026 mention a possible change to the 120-day period. Until it is official, plan with 120 days.",
      ],
    },
    {
      title: "How registration works",
      steps: [
        <><strong>Pay the fee.</strong> The fee (harç) can be paid at a tax office or through the Revenue Administration's online tax office. Keep the receipt.</>,
        <><strong>Register the device.</strong> If you have an e-Devlet password (possible once you have a foreign ID number, usually with your residence permit), you can use the BTK IMEI registration service on e-Devlet. Otherwise, take the receipt and your passport to a mobile operator's subscriber centre.</>,
        <><strong>Do it well before day 120.</strong> Start well before the deadline: you may need your residence permit card or tax number first.</>,
      ],
    },
    {
      title: "Good to know",
      bullets: [
        "Registration is tied to your passport and is limited: news reports describe one device per passport in a three-year period.",
        "The fee changes every year, usually in January. Spring 2027 arrivals should expect a different amount.",
        "Budventure counts the 120 days from your arrival date and shows the deadline, so you can decide in time.",
      ],
    },
  ],
  sources: [
    ["IMEI registration fee 2026 and steps (ShiftDelete)", "https://shiftdelete.net/imei-kayit-ucreti"],
    ["IMEI registration fee 2026, legal basis: Harçlar Kanunu General Communiqué No. 98 (law firm summary)", "https://www.tahanci.av.tr/imei-kayit-ucreti/"],
    ["How to register an IMEI (ShiftDelete)", "https://shiftdelete.net/imei-kaydi-nasil-yapilir?amp=1"],
    ["Information and Communication Technologies Authority (BTK)", "https://www.btk.gov.tr"],
    ["TCMB indicative exchange rates, 27 Nov 2026", "https://www.turkiye.gov.tr/doviz-kurlari"],
  ],
};

export const Route = createFileRoute("/projeler/budventure/guides/imei")({
  head: () => guideHead("imei", "Bringing your phone to Türkiye: IMEI registration (2026)", "Phones from abroad work with a Turkish SIM for about 120 days. The 2026 IMEI registration fee, how to register, and how to decide. A guide for exchange students."),
  component: () => <Guide g={g} />,
});
