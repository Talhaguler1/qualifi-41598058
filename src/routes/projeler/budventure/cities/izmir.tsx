import { createFileRoute } from "@tanstack/react-router";
import { CityGuide, cityHead, FUN, PERSONAL, PHONE, type CityGuideData } from "./-CityGuide";

const city: CityGuideData = {
  name: "İzmir",
  intro: "An estimated monthly budget for one student by the Aegean, in Turkish lira and euros, plus the one-off costs that surprise most new arrivals. Rents are well below those in İstanbul. Prices change every month, so treat these as a starting point and check the sources.",
  dorm: { item: "Dorm (private student residence, shared room)", amount: 16000, note: "Lowest 2026 private dorm prices reported in İzmir start around ₺15,500. Meals usually not included.", estimate: true },
  shared: { item: "Room in a shared flat, bills included", amount: 15000, note: "Our estimate: about a third of the average İzmir rent (₺33,369, Endeksa, Aug 2026) plus bills and a furnished-room premium.", estimate: true },
  food: { item: "Food", amount: 12000, note: "Groceries plus some cheap meals out. Anchored on the TÜRK-İŞ October 2026 food basket (about ₺9,500 per person cooking at home).", estimate: true },
  transport: { item: "Transport (ESHOT youth pass, 100 rides)", amount: 740, note: "ESHOT youth pass of 100 rides valid for 30 days, tariff of 1 April 2026. It is not unlimited.", estimate: false },
  phone: PHONE,
  fun: FUN(5000),
  personal: PERSONAL(2500),
  transitCard: { item: "İzmirim Kart", amount: "about ₺100", note: "No reliable source for the card fee. Estimate." },
  tip: "The youth pass counts rides, so a day with many transfers uses more of it. Walking along the Kordon is free.",
  sources: [["İzmir, Ankara and İstanbul transport fares 2026 (news report)", "https://www.yeniizmir.com/toplu-ulasim-ucretleri-2026-istanbul-izmir-ankara-ve-diger-sehirlerde-guncel-fiyatlar"]],
};

export const Route = createFileRoute("/projeler/budventure/cities/izmir")({
  head: () => cityHead(city.name, "izmir"),
  component: () => <CityGuide city={city} />,
});
