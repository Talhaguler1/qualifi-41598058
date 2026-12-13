# Sources

Budventure is a budgeting tool, not financial advice. Every number the budget model uses is listed here with its source and date. **Estimate** marks a figure without a reliable single source: it is our own judgement from the sources nearby and should be checked with students on the ground. Prices were collected in November 2026; city costs are stated at November 2026 prices (`PRICE_BASE = 2026-11-01` in `model.js`).

## Money assumptions (editable in the app)

| Value | Default | Source | Date | Status |
|---|---|---|---|---|
| EUR→TRY rate | ₺55.61 per €1 | TCMB indicative EUR selling rate 55.6058, via https://www.turkiye.gov.tr/doviz-kurlari | 27 Nov 2026 | Official |
| TRY price rise | 2.2% per month | TÜİK CPI October 2026: annual 29.77% (monthly 2.58%), reported e.g. https://www.capital.com.tr/haberler/tum-haberler/tuik-2026-yili-ekim-ayi-enflasyon-rakamlarini-acikladi. 1.2977^(1/12) − 1 ≈ 2.2% | Published 3 Nov 2026 | Official data, spread is our method |
| Lira weakening vs euro | 1.0% per month | From EUR/TRY of roughly ₺49 a year earlier to ₺55.6 now (≈ 13% a year) | Nov 2026 | **Estimate** |

No live currency API is used. The student enters the rate they actually get.

## One-off arrival items (2026 tariffs, TRY)

| Item | Amount | Source | Status |
|---|---|---|---|
| Residence permit card fee | ₺964 | Göç İdaresi, belge bedeli ve harç miktarı: https://www.goc.gov.tr/belge-bedeli-ve-harc-miktari | Official 2026 |
| Residence permit fee (harç) for students | ₺0 (exempt) | METU International Students Office: https://iso.metu.edu.tr/tr/oturum-izni ("only the 964 TL card fee") | Official university guidance; confirm for exchange students |
| Health insurance, GSS for foreign students | ₺1,321.20 per month | 2026 GSS premiums (gross minimum wage ₺33,030 ÷ 3 × 12%): https://prozon.net/sirkuler/2026-yili-odenecek-genel-saglik-sigortasi-primleri/ and https://www.sgkport.com/tablolar-oranlar-listeler/sgk-prim-oranlari | Official 2026 (SGK rule, secondary publication) |
| IMEI registration fee | ₺54,258 | Harçlar Kanunu Genel Tebliği Seri No 98, Resmî Gazete 31 Dec 2025; reported e.g. https://shiftdelete.net/imei-kayit-ucreti | Official 2026 |
| ~120-day limit for unregistered phones | 120 days | Same sources as IMEI fee | Official rule, widely reported |
| Local SIM starter pack | ₺1,500 | Reported ₺1,000–1,800 for 2026 tourist/starter packs: https://www.traveltomtom.net/destinations/europe/turkey/turkey-sim-card-for-tourists, https://www.settle-in-turkey.com/blog/sim-card-turkey-residents-2026 | **Estimate** |
| İstanbulkart (student card) | ₺140 | Sources conflict (₺10 vs ₺140): https://metrobusduraklari.tr/ogrenci-akbili/ | **Estimate** (higher figure used) |
| Other transit cards (AnkaraKart, İzmirim Kart, Es Kart, Antalyakart) | ₺100 | No reliable source found | **Estimate** |

For trips starting in 2027 or later, the app raises these 2026 tariffs by twelve months of the price assumption and labels them "Estimate for 2027", because new fees usually start each January.

Health insurance note: some host universities require exchange students to buy private insurance instead of GSS. The app uses the GSS amount and tells the student to ask their university.

## City costs per month (TRY, November 2026 prices, one student)

| | İstanbul | Ankara | İzmir | Eskişehir | Antalya |
|---|---|---|---|---|---|
| Dorm (private residence, shared room, meals not included) | 18,000 | 17,500 | 16,000 | 12,000 | 16,000 |
| Room in a shared flat, bills included | 22,000 | 15,000 | 15,000 | 9,500 | 13,000 |
| Food | 13,000 | 11,500 | 12,000 | 10,500 | 12,000 |
| Transport (student monthly pass) | 653 | 650 | 740 | 500 | 1,000 |
| Phone (prepaid package) | 800 | 800 | 800 | 800 | 800 |
| Activities | 6,000 | 4,500 | 5,000 | 4,000 | 5,000 |
| Personal | 3,000 | 2,500 | 2,500 | 2,500 | 2,500 |

Sources and status per row:

- **Dorm** (low end of private dorm prices, multi-bed rooms): 2026 private dorm price reports, e.g. https://bigpara.hurriyet.com.tr/haberler/ekonomi-haberleri/ogrenci-illerinde-2026-ozel-yurt-tarifesi-8-bin-ila-80-bin-tl-arasinda_ID102235819/ and https://www.eleman.net/is-rehberi/egitim/istanbul-ozel-yurt-fiyatlari-h13878. Ankara: lowest ₺175,000/year ÷ 10 instalments. Eskişehir: ₺10,000–15,000 for multi-bed rooms. Antalya and İzmir: lowest listed about ₺15,500. İstanbul: range starts around ₺15,000. Status: **estimate within a sourced range** (Sep 2026).
- **Shared flat room**: Endeksa/Emlakjet August 2026 average whole-home rents (İstanbul ₺45,510, Ankara ₺34,440, İzmir ₺33,369, Antalya ₺29,306), reported at https://www.haber3.com/foto-galeri/haber/turkiyenin-kira-ortalamasi-alindi-iste-il-il-konut-kiralari-ile-en-ucuz-ve-en-pahali-illerimiz-galeri-6264576; Eskişehir ₺17,420 from https://www.hepsiemlak.com/emlak-yasam/ogrenci-kiralik-ev-arayisi. Our method: about one third of the average, plus bills and a furnished-room premium. Status: **estimate**.
- **Private studio**: 1.8 × the shared-room figure. Status: **estimate**.
- **Food**: anchored on TÜRK-İŞ hunger line for October 2026, ₺38,024 a month for a family of four (≈ ₺9,500 per person cooking at home), https://www.sozcu.com.tr/ekim-ayinda-aclik-siniri-38-bin-lirayi-asti-p374248, plus some eating out. Status: **estimate**.
- **Transport**: İstanbul student monthly pass ₺653 from 20 Jul 2026 (https://www.eleman.net/is-rehberi/pratik-bilgiler/istanbulkart-turleri-ve-kart-ve-abonman-ucretleri-h12609); Ankara EGO unlimited student pass ₺650 from 23 Aug 2026 (https://www.eleman.net/is-rehberi/maaslar-ve-ucretler/ankara-toplu-tasima-ucretleri-h23275); İzmir ESHOT youth pass ₺740 for 100 rides, tariff of 1 Apr 2026 (https://www.yeniizmir.com/toplu-ulasim-ucretleri-2026-istanbul-izmir-ankara-ve-diger-sehirlerde-guncel-fiyatlar); Eskişehir student pass ₺500 (https://turkiyesosyalistpartisi.net/gencligin-ulasim-maliyeti-raporu-genc-sosyalistler-24-eylul-2026/). Status: sourced from news reports of municipal tariffs, not the municipalities' own pages. **Antalya ₺1,000 is an estimate**: no monthly pass price found; 50 student rides × ₺20 (https://www.eleman.net/is-rehberi/guncel/antalya-da-ulasim-ucretlerine-zam-h23647). Exchange students may pay full fare until they get a student card.
- **Phone, Activities, Personal**: no reliable source. Status: **estimate**.

Lifestyle choices scale food, activities and personal costs (×0.76, ×1, ×1.2, ×1.65). A 10% emergency reserve is added to each month.

## Cities abroad: Berlin and Rome (EUR, November 2026)

Used for Turkish students going abroad and for EU students moving between two countries. Amounts are euros per month; grant and costs are both in euros, so no exchange rate applies. Euro prices rise 2% a year in the model (the ECB medium-term target), an assumption.

| Item | Berlin | Rome |
|---|---|---|
| Dorm | 330 | 450 |
| Room in a shared flat | 650 | 615 |
| Food | 250 | 250 |
| Transport | 37.80 | 35 |
| Phone | 15 | 12 |
| Activities | 120 | 110 |
| Personal | 60 | 55 |

- **Berlin rent**: WG room median about €650 warm for winter 2026/27 (Moses Mendelssohn Institut, cited at https://academycon.de/en/ratgeber/studying-in-berlin/); Studierendenwerk dorm about €330 on average (https://www.uniplaces.com/city-explorer/erasmus-in-berlin-student-guide/). Status: **sourced estimate**.
- **Berlin transport**: Deutschlandsemesterticket €226.80 per semester (€37.80 a month), part of a semester fee of about €377 (https://academycon.de/en/ratgeber/studying-in-berlin/). The rest of the fee (about €150) is an arrival item. Status: sourced.
- **Rome rent**: single room average €615 (Immobiliare.it, Aug 2026, cited at https://www.uniplaces.com/city-explorer/erasmus-in-rome-student-guide/); dorm €450 is an **estimate** from guide ranges (https://www.eshousing.com/en/blog/student-rooms-rome-neighbourhoods-prices-2026).
- **Rome transport**: ATAC monthly pass about €35 (https://housinganywhere.com/blog/studying/student-budget-rome). Status: sourced from a guide.
- **Food, phone, activities, personal** in both cities: **estimates** consistent with total student budgets of about €950–1,400 a month in the same guides.

Arrival items abroad:
- **German national visa (D)**: €75 (German Foreign Office, https://www.auswaertiges-amt.de/en/einreiseundaufenthalt/-/215870; German missions in Türkiye, https://tuerkei.diplo.de). Only for Turkish citizens.
- **German public student health insurance**: TK €141.16 a month for students up to 23 in 2026 (https://www.tk.de/en/become-a-member/contribution-foreign-students-german-health-insurance-2038022). Only for Turkish citizens; EU students use the free EHIC.
- **Italian study visa (€116), permesso di soggiorno (about €120) and permit insurance (€200)**: **estimates**; check with the Italian consulate and Poste Italiane.
- **Deposits**: one month of rent reserved (estimate). **SIM**: about €10 (estimate). **Anmeldung, codice fiscale, EHIC**: free.

## Illustrative assets

- `student-city.svg`: original generic student-neighbourhood illustration; not a geographic landmark or map.
- `dining.jpg`: https://images.unsplash.com/photo-1555396273-367ea4eb4db5
- `coffee.jpg`: https://images.unsplash.com/photo-1509042239860-f550ce710b93
- `park.jpg`: https://images.unsplash.com/photo-1519331379826-f10be5486c6f

Photos illustrate atmosphere only. They do not depict or verify the fictional demo businesses. Demo listing prices (₺60–750) are fictional.

- `budventure-logo.png`: web-prepared version of the logo supplied by the project owner in chat (mountain, sun, cloud, green backpack and Budventure wordmark), on a white background.
