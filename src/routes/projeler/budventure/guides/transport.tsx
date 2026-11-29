import { createFileRoute } from "@tanstack/react-router";
import { Guide, guideHead, type GuideData } from "./-Guide";

const rows: [string, string, string, string, string][] = [
  ["İstanbul", "İstanbulkart", "₺22.55", "₺653 a month (unlimited)", "Student pass from 20 July 2026. Full monthly pass: ₺3,628."],
  ["Ankara", "AnkaraKart", "₺20 (full ₺40)", "₺650 a month (unlimited)", "EGO tariff from 23 August 2026."],
  ["İzmir", "İzmirim Kart", "₺17.50 (full ₺35)", "₺740 for 100 rides", "ESHOT tariff of 1 April 2026. Not unlimited."],
  ["Eskişehir", "Es Kart", "₺20 (full ₺40)", "₺500 a month", "Reported 2026 student pass."],
  ["Antalya", "Antalyakart", "₺20 (full ₺42)", "No pass price found", "We found no official monthly student pass price."],
];

const g: GuideData = {
  slug: "transport",
  kicker: "Practical guide",
  title: "Getting around: student transport cards and fares in Türkiye",
  lead: "Every city has its own transport card. With a student card, rides and monthly passes cost a fraction of the full fare, but exchange students often wait a few weeks for it. Here are the 2026 student prices in Budventure's five cities.",
  facts: [
    { label: "İstanbul student pass", value: "₺653", note: "Per month, unlimited, from July 2026." },
    { label: "Ankara student pass", value: "₺650", note: "Per month, unlimited, from August 2026." },
    { label: "Before your student card", value: "Full fare", note: "Budget for a few weeks at full price." },
  ],
  sections: [
    {
      title: "Student fares by city (2026)",
      body: (
        <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: "#ece4cc", background: "#fff" }}>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr style={{ background: "#fff4d1", color: "#1c1d2d" }}>
                <th className="p-3">City</th><th className="p-3">Card</th><th className="p-3">Student ride</th><th className="p-3">Student pass</th><th className="p-3">Note</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-t align-top" style={{ borderColor: "#ece4cc" }}>
                  <td className="p-3 font-semibold" style={{ color: "#1c1d2d" }}>{r[0]}</td><td className="p-3">{r[1]}</td><td className="p-3">{r[2]}</td><td className="p-3">{r[3]}</td><td className="p-3">{r[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      title: "Getting a student card",
      steps: [
        <><strong>Ask your international office first.</strong> Rules for exchange students differ by city. Usually you need a student certificate from your host university, and sometimes your residence permit.</>,
        <><strong>Apply</strong> at the card's application centre or online, with your passport, student certificate and a photo. The card fee itself is small (sources disagree for İstanbulkart: about ₺10–140).</>,
        <><strong>Load a pass or credit.</strong> Until the student card arrives, use a normal card at full fare.</>,
      ],
    },
    {
      title: "Good to know",
      bullets: [
        "In İstanbul, ferries, metro, Marmaray and buses all take the same İstanbulkart.",
        "İzmir's youth pass counts rides, so many transfers use it up faster.",
        "Fares change during the year. Check the municipal transport site before you buy a pass.",
        "Budventure reserves the monthly pass for your city in your plan, so it doesn't come out of your daily budget.",
      ],
    },
  ],
  sources: [
    ["İstanbulkart fares 2026", "https://www.eleman.net/is-rehberi/pratik-bilgiler/istanbulkart-turleri-ve-kart-ve-abonman-ucretleri-h12609"],
    ["İstanbulkart for students (card fee sources disagree)", "https://metrobusduraklari.tr/ogrenci-akbili/"],
    ["Ankara public transport fares 2026", "https://www.eleman.net/is-rehberi/maaslar-ve-ucretler/ankara-toplu-tasima-ucretleri-h23275"],
    ["İzmir, Ankara and İstanbul fares 2026 (news report)", "https://www.yeniizmir.com/toplu-ulasim-ucretleri-2026-istanbul-izmir-ankara-ve-diger-sehirlerde-guncel-fiyatlar"],
    ["City fares for full and student tickets (news report)", "https://www.milliirade.com/sehir-sehir-toplu-ulasim-ucretleri-tam-ve-ogrenci-biletleri-ne-kadar"],
    ["Youth transport cost report, September 2026", "https://turkiyesosyalistpartisi.net/gencligin-ulasim-maliyeti-raporu-genc-sosyalistler-24-eylul-2026/"],
    ["Antalya fares", "https://www.eleman.net/is-rehberi/guncel/antalya-da-ulasim-ucretlerine-zam-h23647"],
    ["Erasmus guide: İstanbulkart for international students", "https://erasmussocialistanbul.blogspot.com/2025/08/how-to-obtain-and-use-istanbulkart-as.html"],
  ],
};

export const Route = createFileRoute("/projeler/budventure/guides/transport")({
  head: () => guideHead("transport", "Student transport cards and fares in Türkiye (2026)", "Student fares and monthly passes in İstanbul, Ankara, İzmir, Eskişehir and Antalya, and how exchange students get a student transport card."),
  component: () => <Guide g={g} />,
});
