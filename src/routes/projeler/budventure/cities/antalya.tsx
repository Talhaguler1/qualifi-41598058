import { createFileRoute } from "@tanstack/react-router";
import { CityGuide, cityHead, FUN, PERSONAL, PHONE, type CityGuideData } from "./-CityGuide";

const city: CityGuideData = {
  name: "Antalya",
  intro: "An estimated monthly budget for one student on the Mediterranean coast, in Turkish lira and euros, plus the one-off costs that surprise most new arrivals. Prices near the tourist areas are higher than in student neighbourhoods. Prices change every month, so treat these as a starting point and check the sources.",
  dorm: { item: "Dorm (private student residence, shared room)", amount: 16000, note: "Lowest 2026 private dorm prices reported in Antalya start around ₺15,500. Meals usually not included.", estimate: true },
  shared: { item: "Room in a shared flat, bills included", amount: 13000, note: "Our estimate: about a third of the average Antalya rent (₺29,306, Endeksa, Aug 2026) plus bills and a furnished-room premium.", estimate: true },
  food: { item: "Food", amount: 12000, note: "Groceries plus some cheap meals out. Anchored on the TÜRK-İŞ October 2026 food basket (about ₺9,500 per person cooking at home).", estimate: true },
  transport: { item: "Transport (about 50 student rides)", amount: 1000, note: "We found no monthly student pass price, so this is 50 student rides at ₺20.", estimate: true },
  phone: PHONE,
  fun: FUN(5000),
  personal: PERSONAL(2500),
  transitCard: { item: "Antalyakart", amount: "about ₺100", note: "No reliable source for the card fee. Estimate." },
  tip: "Shop where locals shop: markets and neighbourhood stores are much cheaper than around Kaleiçi and the beaches.",
  sources: [["Antalya transport fares (student ride ₺20)", "https://www.eleman.net/is-rehberi/guncel/antalya-da-ulasim-ucretlerine-zam-h23647"]],
};

export const Route = createFileRoute("/projeler/budventure/cities/antalya")({
  head: () => cityHead(city.name, "antalya"),
  component: () => <CityGuide city={city} />,
});
