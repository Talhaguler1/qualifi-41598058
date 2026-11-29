import { createFileRoute } from "@tanstack/react-router";
import { CityGuide, cityHead, FUN, PERSONAL, PHONE, type CityGuideData } from "./-CityGuide";

const city: CityGuideData = {
  name: "Ankara",
  intro: "An estimated monthly budget for one student in the capital, in Turkish lira and euros, plus the one-off costs that surprise most new arrivals. Ankara is calmer and usually cheaper than İstanbul, with large campuses and good student transport. Prices change every month, so treat these as a starting point and check the sources.",
  dorm: { item: "Dorm (private student residence, shared room)", amount: 17500, note: "Lowest 2026 private dorm price reported in Ankara: ₺175,000 a year, usually paid in 10 instalments.", estimate: true },
  shared: { item: "Room in a shared flat, bills included", amount: 15000, note: "Our estimate: about a third of the average Ankara rent (₺34,440, Endeksa, Aug 2026) plus bills and a furnished-room premium.", estimate: true },
  food: { item: "Food", amount: 11500, note: "Groceries plus some cheap meals out. Anchored on the TÜRK-İŞ October 2026 food basket (about ₺9,500 per person cooking at home).", estimate: true },
  transport: { item: "Transport (EGO unlimited student pass)", amount: 650, note: "EGO unlimited monthly student pass from 23 August 2026. Until you have a student card you pay full fares (₺40 a ride).", estimate: false },
  phone: PHONE,
  fun: FUN(4500),
  personal: PERSONAL(2500),
  transitCard: { item: "AnkaraKart", amount: "about ₺100", note: "No reliable source for the card fee. Estimate." },
  tip: "The EGO unlimited student pass is great value once you have your student card. Ask your international office which documents EGO needs.",
  sources: [["Ankara public transport fares 2026", "https://www.eleman.net/is-rehberi/maaslar-ve-ucretler/ankara-toplu-tasima-ucretleri-h23275"]],
};

export const Route = createFileRoute("/projeler/budventure/cities/ankara")({
  head: () => cityHead(city.name, "ankara"),
  component: () => <CityGuide city={city} />,
});
