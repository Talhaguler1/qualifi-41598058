import { createFileRoute } from "@tanstack/react-router";
import { CityGuide, cityHead, FUN, PERSONAL, PHONE, type CityGuideData } from "./-CityGuide";

const city: CityGuideData = {
  name: "İstanbul",
  intro: "An estimated monthly budget for one student, in Turkish lira and euros, plus the one-off costs that surprise most new arrivals. İstanbul is the most expensive city in our guides, mostly because of rent. Prices in Türkiye change every month, so treat these as a starting point and check the sources.",
  dorm: { item: "Dorm (private student residence, shared room)", amount: 18000, note: "Low end of 2026 private dorm prices in İstanbul (about ₺15,000–80,000). Meals usually not included.", estimate: true },
  shared: { item: "Room in a shared flat, bills included", amount: 22000, note: "Our estimate: about a third of the average İstanbul rent (₺45,510, Endeksa, Aug 2026) plus bills and a furnished-room premium.", estimate: true },
  food: { item: "Food", amount: 13000, note: "Groceries plus some cheap meals out. Anchored on the TÜRK-İŞ October 2026 food basket (about ₺9,500 per person cooking at home).", estimate: true },
  transport: { item: "Transport (student monthly pass)", amount: 653, note: "İstanbulkart student monthly pass from 20 July 2026. Until you have a student card you pay full fares.", estimate: false },
  phone: PHONE,
  fun: FUN(6000),
  personal: PERSONAL(3000),
  transitCard: { item: "İstanbulkart", amount: "about ₺140", note: "Sources disagree on the student card fee. Estimate." },
  tip: "Ferries are public transport here: the same İstanbulkart, and the best views in the city.",
  sources: [["İstanbulkart fares 2026", "https://www.eleman.net/is-rehberi/pratik-bilgiler/istanbulkart-turleri-ve-kart-ve-abonman-ucretleri-h12609"]],
};

export const Route = createFileRoute("/projeler/budventure/cities/istanbul")({
  head: () => cityHead(city.name, "istanbul"),
  component: () => <CityGuide city={city} />,
});
