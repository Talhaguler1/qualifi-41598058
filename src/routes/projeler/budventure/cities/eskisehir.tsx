import { createFileRoute } from "@tanstack/react-router";
import { CityGuide, cityHead, FUN, PERSONAL, PHONE, type CityGuideData } from "./-CityGuide";

const city: CityGuideData = {
  name: "Eskişehir",
  intro: "An estimated monthly budget for one student in one of the best-known student cities in Türkiye, in Turkish lira and euros, plus the one-off costs that surprise most new arrivals. Eskişehir is the least expensive city in our guides. Prices change every month, so treat these as a starting point and check the sources.",
  dorm: { item: "Dorm (private student residence, shared room)", amount: 12000, note: "2026 private dorm prices for multi-bed rooms in Eskişehir are reported at about ₺10,000–15,000.", estimate: true },
  shared: { item: "Room in a shared flat, bills included", amount: 9500, note: "Our estimate: about a third of the average Eskişehir rent (₺17,420) plus bills and a furnished-room premium.", estimate: true },
  food: { item: "Food", amount: 10500, note: "Groceries plus some cheap meals out. Anchored on the TÜRK-İŞ October 2026 food basket (about ₺9,500 per person cooking at home).", estimate: true },
  transport: { item: "Transport (student monthly pass)", amount: 500, note: "Student pass reported at ₺500 in 2026 (a single student ride is ₺20).", estimate: false },
  phone: PHONE,
  fun: FUN(4000),
  personal: PERSONAL(2500),
  transitCard: { item: "Es Kart", amount: "about ₺100", note: "No reliable source for the card fee. Estimate." },
  tip: "Trams cover most of the city, and the centre is small enough to walk. Many students live close to campus.",
  sources: [
    ["Student rents by city, Hepsiemlak", "https://www.hepsiemlak.com/emlak-yasam/ogrenci-kiralik-ev-arayisi"],
    ["Youth transport cost report, September 2026", "https://turkiyesosyalistpartisi.net/gencligin-ulasim-maliyeti-raporu-genc-sosyalistler-24-eylul-2026/"],
  ],
};

export const Route = createFileRoute("/projeler/budventure/cities/eskisehir")({
  head: () => cityHead(city.name, "eskisehir"),
  component: () => <CityGuide city={city} />,
});
