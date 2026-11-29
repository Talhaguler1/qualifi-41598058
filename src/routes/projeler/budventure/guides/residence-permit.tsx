import { createFileRoute } from "@tanstack/react-router";
import { Guide, guideHead, type GuideData } from "./-Guide";

const g: GuideData = {
  slug: "residence-permit",
  kicker: "Practical guide",
  title: "Your student residence permit in Türkiye",
  lead: "If you stay longer than 90 days, you usually need a residence permit (ikamet izni); confirm with your international office. For students the process is mostly online and the cost is small, but the deadlines are short. Here is what to expect.",
  facts: [
    { label: "Card fee (2026)", value: "₺964", note: "Students are usually exempt from the permit fee (harç)." },
    { label: "When to apply", value: "First weeks", note: "Usually within 30 days of arrival; some universities ask for less." },
    { label: "Health insurance", value: "Required", note: "GSS for foreign students: ₺1,321.20 a month in 2026." },
  ],
  sections: [
    {
      title: "Step by step",
      steps: [
        <><strong>Arrive and register at your university.</strong> You need your student certificate (öğrenci belgesi). Applications made from abroad are not valid.</>,
        <><strong>Fill in the online form</strong> on the e-ikamet system of the Presidency of Migration Management (e-ikamet.goc.gov.tr) and print it.</>,
        <><strong>Get health insurance.</strong> Either GSS (Turkish public insurance for foreign students, applied for within 3 months of enrolment) or a private policy accepted for residence permits. Ask your host university which one exchange students use.</>,
        <><strong>Pay the card fee</strong> (₺964 in 2026) and collect the documents your university asks for: usually passport and entry stamp copies, photos, the printed form, student certificate, insurance and often a tax number.</>,
        <><strong>Submit the documents</strong>, either to your university's international office (many collect them within 7–15 days) or at your appointment with the provincial migration office.</>,
      ],
    },
    {
      title: "Deadlines: plan for the shortest one",
      body: <p>Sources and universities give different deadlines: about one month for the online application, and between 7 and 15 days for handing in documents at some universities. Ask your international office in your first week and follow their date.</p>,
    },
    {
      title: "Good to know",
      bullets: [
        "Your residence permit card gives you a foreign ID number, which makes banking, e-Devlet and IMEI registration easier.",
        "Fees are updated every year, usually in January.",
        "Budventure reserves the card fee and insurance in your plan, so they don't come out of your daily budget by surprise.",
      ],
    },
  ],
  sources: [
    ["Presidency of Migration Management: document fees and charges", "https://www.goc.gov.tr/belge-bedeli-ve-harc-miktari"],
    ["e-ikamet online application", "https://e-ikamet.goc.gov.tr"],
    ["METU International Students Office: residence permit (students pay only the card fee)", "https://iso.metu.edu.tr/tr/oturum-izni"],
    ["İTÜ: student residence permit application process", "https://www.sis.itu.edu.tr/EN/student/intenational-students/residence-permit.php"],
    ["Boğaziçi University: the student residence permit", "https://intl.bogazici.edu.tr/node/100022553"],
    ["Sabancı University: residence permit for exchange students", "https://iro.sabanciuniv.edu/en/exchange-students-guide/residence-permit"],
    ["2026 GSS premiums", "https://prozon.net/sirkuler/2026-yili-odenecek-genel-saglik-sigortasi-primleri/"],
  ],
};

export const Route = createFileRoute("/projeler/budventure/guides/residence-permit")({
  head: () => guideHead("residence-permit", "Student residence permit in Türkiye (2026)", "How exchange students get a residence permit in Türkiye: deadlines, documents, the ₺964 card fee, the student fee exemption and health insurance."),
  component: () => <Guide g={g} />,
});
