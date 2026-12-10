/**
 * MIS203 semester project board (Topic 09, Anatolian Football League): the 5-person team's plan.
 * Shared by the page and the server: the server only accepts state keys that exist here.
 * People are K1–K5 until the team types their names on the page.
 */

export const MIS203_PAGE_ID = "mis203-futbol";
/** State events live under their own page id so they never mix with comments. */
export const MIS203_STATE_PAGE_ID = "mis203-futbol:state";

export type Who = "all" | "k1" | "k2" | "k3" | "k4" | "k5";
export type TaskStatus = "todo" | "doing" | "done";
export const TASK_STATUSES: readonly TaskStatus[] = ["todo", "doing", "done"];

export type Role = { id: Exclude<Who, "all">; code: string; title: string; owns: string; reviews: string };
export const ROLES: Role[] = [
  { id: "k1", code: "K1", title: "Lider / iş analisti", owns: "İşletme tanımı, 15+ iş kuralı, 5+ yönetici sorusu, rapor birleştirme, yönetici özeti, sonuç, AI beyanı, katkı tablosu, ZIP yükleme", reviews: "K2'nin EER'si" },
  { id: "k2", code: "K2", title: "EER / veri sözlüğü", owns: "EER (draw.io, crow's foot), tasarım kararları, veri sözlüğü, trigger, transaction, GRANT/REVOKE, DDL trigger, DBeaver export", reviews: "K3'ün şeması ve DDL'i" },
  { id: "k3", code: "K3", title: "Şema / DDL / nesneler", owns: "İlişkisel şema, FD'ler, normalizasyon, 01_create.sql, 04_objects.sql, 05_bonus.sql, akşam tam testleri", reviews: "K5'in sorguları" },
  { id: "k4", code: "K4", title: "Veri / sorgular A", owns: "02_insert.sql, bütünlük testleri, Q01–Q11 ve Q23", reviews: "K3'ün nesneleri" },
  { id: "k5", code: "K5", title: "Sorgular B / sunum", owns: "Q12–Q22 (MERGE dahil), slaytlar, canlı demo senaryosu", reviews: "K4'ün verisi" },
];

export type Task = { id: string; who: Who; text: string; flag?: boolean };
export type Day = { id: string; label: string; date: string; iso: string; title: string; output: string; tasks: Task[] };

export const DAYS: Day[] = [
  {
    id: "d1", label: "1. Gün", date: "11.12 Cuma", iso: "2026-12-11", title: "Analiz ve tasarım kilidi",
    output: "Onaylı iş kuralları, EER v1 ve ilişkisel şema v1",
    tasks: [
      { id: "d1-all-1", who: "all", text: "Sabah 2 saat ortak toplantı: roller, 14 karar, 17 tablo kilidi (aşağıdaki gündem)" },
      { id: "d1-all-3", who: "all", text: "16:00 ara kontrol (15 dk): EER taslağı, veri planı ve sorgu listesi birbirini tutuyor mu", flag: true },
      { id: "d1-all-2", who: "all", text: "Akşam 1 saat: EER ve şemayı Ek A kontrol listesine göre gözden geçir, tasarımı kilitle" },
      { id: "d1-k1-1", who: "k1", text: "İşletme tanımı (1–2 sayfa), 15+ iş kuralı, 5+ yönetici sorusu" },
      { id: "d1-k1-2", who: "k1", text: "Drive klasörünü ve Google Docs rapor şablonunu kur" },
      { id: "d1-k1-3", who: "k1", text: "Veritabanı adını TA'ya sor" },
      { id: "d1-k2-1", who: "k2", text: "EER v1 (draw.io, crow's foot): supertype/subtype, weak, unary, M:N, Home/Away, MatchLineup, kardinaliteler" },
      { id: "d1-k3-1", who: "k3", text: "İlişkisel şema v1 (PK altı çizili, FK işaretli) ve kısıt aday listesi" },
      { id: "d1-k3-2", who: "k3", text: "WITH CHECK OPTION ve CREATE INDEX konularını eski ders slaytlarında bul" },
      { id: "d1-k4-1", who: "k4", text: "Veri planı (Sheets): 10 kulüp, 3 sezon, 60+ oyuncu, hakemler; uç durum listesi" },
      { id: "d1-k4-2", who: "k4", text: "UNION, CASE, COALESCE/NULLIF konularını slaytlarda bul" },
      { id: "d1-k5-1", who: "k5", text: "23 sorgunun tablo ve veri ihtiyacı; 16:00'ya kadar K4'e ilet" },
      { id: "d1-k5-2", who: "k5", text: "MERGE konusunu slaytlarda bul" },
    ],
  },
  {
    id: "d2", label: "2. Gün", date: "12.12 Cumartesi", iso: "2026-12-12", title: "Fiziksel tasarım ve veri",
    output: "01_create.sql ve 02_insert.sql boş bir veritabanında hatasız çalışıyor",
    tasks: [
      { id: "d2-all-1", who: "all", text: "Akşam: K3 tabloları, K4 veriyi anlatır; herkes 01 + 02'yi kendi laptopunda boş DB'de çalıştırır" },
      { id: "d2-k1-1", who: "k1", text: "Rapor bölüm 3'ü bitir; mapping açıklamalarını K3 ile yaz" },
      { id: "d2-k2-1", who: "k2", text: "EER final + PNG" },
      { id: "d2-k2-2", who: "k2", text: "Veri sözlüğü (her tablo: kolon, tip, PK/FK, NULL, kısıt, açıklama)" },
      { id: "d2-k2-3", who: "k2", text: "Trigger ve transaction taslağına başla" },
      { id: "d2-k3-1", who: "k3", text: "Öğlene kadar 01_create.sql v1 (parent → child sırası, kısıtlar, 2 indeks)", flag: true },
      { id: "d2-k3-2", who: "k3", text: "3 tablo için FD; normalizasyon örneği (hakem maç raporu UNF → 3NF)" },
      { id: "d2-k4-1", who: "k4", text: "02_insert.sql: Match ve MatchEvent 40+, MatchLineup 10+ maç, NULL ve uç durumlar" },
      { id: "d2-k4-2", who: "k4", text: "3 reddedilen ifade (PK, FK, CHECK) + DBeaver hata ekran görüntüsü" },
      { id: "d2-k5-1", who: "k5", text: "İlk sorguları DDL üzerinde dene" },
      { id: "d2-k5-2", who: "k5", text: "Öğlen eksik uç durumları K4'e ilet", flag: true },
    ],
  },
  {
    id: "d3", label: "3. Gün", date: "13.12 Pazar", iso: "2026-12-13", title: "Sorgular, nesneler, bonus",
    output: "01–05 SQL dosyaları test edildi, tüm ekran görüntüleri alındı",
    tasks: [
      { id: "d3-all-1", who: "all", text: "Akşam: yeni boş DB'de 01 → 05 sırayla tam test; hata düzelmeden gün kapanmaz" },
      { id: "d3-all-2", who: "all", text: "Akşam: her sahip kendi nesnesini çalışırken gösterir (Q&A hazırlığı)" },
      { id: "d3-k1-1", who: "k1", text: "Yönetici özeti, sonuç, AI kullanım beyanı, katkı tablosu taslağı" },
      { id: "d3-k1-2", who: "k1", text: "Gelen bölümleri rapora birleştir" },
      { id: "d3-k2-1", who: "k2", text: "Trigger, transaction, GRANT/REVOKE ve DDL trigger'ı yazıp K3'e teslim et" },
      { id: "d3-k2-2", who: "k2", text: "İndeks ve kısıt gerekçeleri (CASCADE / NO ACTION neden); DBeaver export" },
      { id: "d3-k3-1", who: "k3", text: "04_objects.sql: 2 view (biri WITH CHECK OPTION), 2 procedure + EXEC, function; K2'nin kısmını birleştir" },
      { id: "d3-k3-2", who: "k3", text: "05_bonus.sql: WHILE/cursor ve fn_ClubSquad" },
      { id: "d3-k4-1", who: "k4", text: "Q01–Q11 ve Q23: soru, SQL, ekran görüntüsü, yöneticiye 1 cümle" },
      { id: "d3-k5-1", who: "k5", text: "Q12–Q22 (Q19 ANY/ALL, Q20–21 öncesi/sonrası, Q22 MERGE), aynı format" },
    ],
  },
  {
    id: "d4", label: "4. Gün", date: "14.12 Pazartesi", iso: "2026-12-14", title: "Rapor, sunum, teslim",
    output: "ZIP yüklendi ve LMS'ten indirilip kontrol edildi",
    tasks: [
      { id: "d4-all-1", who: "all", text: "Öğleden sonra 2 tam prova (5 dk, süre tutarak) + 30 dk çapraz soru" },
      { id: "d4-all-2", who: "all", text: "Katkı tablosunu herkes onaylar" },
      { id: "d4-k1-1", who: "k1", text: "Raporu bitir: en fazla 20 sayfa, Arial/Calibri 11 pt, PDF" },
      { id: "d4-k1-2", who: "k1", text: "Akşam tek ZIP'i yükle, LMS'ten indirip tüm dosyaları kontrol et", flag: true },
      { id: "d4-k2-1", who: "k2", text: "EER png + drawio ve 4_Export klasörünü ZIP yapısına koy" },
      { id: "d4-k3-1", who: "k3", text: "Raporu Ek A kontrol listesine göre satır satır denetle (K4 ile)" },
      { id: "d4-k4-1", who: "k4", text: "Raporu Ek A kontrol listesine göre satır satır denetle (K3 ile)" },
      { id: "d4-k5-1", who: "k5", text: "Slaytlar PDF; demo senaryosu (Q13, Q07, Q19 + sp_RecordMatchEvent + trigger)" },
    ],
  },
  {
    id: "d5", label: "Sonrası", date: "15–17.12", iso: "2026-12-15", title: "Yedek gün, son prova, sunum",
    output: "17.12 Perşembe sunum: 5 dk + 10 dk soru",
    tasks: [
      { id: "d5-all-1", who: "all", text: "15.12: ZIP yüklenmediyse eksikleri kapat ve yükle; yüklendiyse sunum laptopunda DB'yi sıfırdan kur, demo scriptini dene" },
      { id: "d5-all-2", who: "all", text: "16.12: süre tutarak son prova + 20 dk çapraz soru; adaptör ve şarj hazır (LMS son tarih 23:59, bu güne iş bırakmıyoruz)", flag: true },
      { id: "d5-all-3", who: "all", text: "17.12: projeksiyon testi, DBeaver'da veritabanı açık; sunum sırası K1 → K5" },
    ],
  },
];

export const MILESTONES = [
  { iso: "2026-12-11", date: "11.12", day: "Cuma", title: "Tasarım kilidi" },
  { iso: "2026-12-12", date: "12.12", day: "Cumartesi", title: "01–02 çalışıyor" },
  { iso: "2026-12-13", date: "13.12", day: "Pazar", title: "01–05 test edildi" },
  { iso: "2026-12-14", date: "14.12", day: "Pazartesi", title: "ZIP yüklendi" },
  { iso: "2026-12-15", date: "15.12", day: "Salı", title: "Yedek gün" },
  { iso: "2026-12-16", date: "16.12", day: "Çarşamba", title: "LMS 23:59", alert: true },
  { iso: "2026-12-17", date: "17.12", day: "Perşembe", title: "Sunum" },
] as const;

/** Countdown targets, Istanbul time. */
export const DEADLINES = [
  { id: "zip", label: "ZIP iç hedefi", at: "2026-12-14T23:59:00+03:00", note: "Pazartesi akşamı yüklüyoruz" },
  { id: "lms", label: "LMS son tarihi", at: "2026-12-16T23:59:00+03:00", note: "Geç teslim kabul edilmiyor" },
  { id: "talk", label: "Sunum", at: "2026-12-17T09:00:00+03:00", note: "17 Aralık Perşembe" },
] as const;

export const DECISIONS: { topic: string; choice: string }[] = [
  { topic: "SQL sözdizimi", choice: "Karar verildi: DBeaver/DBEngine ders sunumundaki sözdiziminin hepsini destekliyor" },
  { topic: "Kapsam", choice: "17 tablo (MatchLineup dahil), başka ekstra yok" },
  { topic: "Unary ilişki", choice: "ClubStaff.ReportsToStaffID: teknik direktör diğer personeli yönetir" },
  { topic: "Skor", choice: "Saklanmaz, MatchEvent'ten türetilir (3NF tartışması rapora)" },
  { topic: "Standing", choice: "Tablo değil view: vw_LeagueTable" },
  { topic: "Supertype kısıtları", choice: "Disjoint + total, discriminator StaffType" },
  { topic: "Contract PK", choice: "Surrogate ContractID + UNIQUE(PlayerID, ClubID, StartDate)" },
  { topic: "İsimlendirme", choice: "İngilizce PascalCase, tekil tablo adı; vw_, sp_, fn_ önekleri" },
  { topic: "Veri", choice: "Kurgu Anadolu kulüpleri, gerçekçi tarih ve skorlar" },
  { topic: "Sezonlar", choice: "3 sezon (2023/24–2025/26)" },
  { topic: "Veritabanı adı", choice: "TA'ya sorulacak; o zamana kadar MIS203_Gxx_AnatolianFootballLeague" },
  { topic: "Normalizasyon belgesi", choice: "Hakem maç raporu" },
  { topic: "Çalışma ortamı", choice: "Drive (rapor, EER, SQL); Git bilen varsa SQL için GitHub" },
  { topic: "Katkı ve AI beyanı", choice: "Her gün herkes 2 satır not düşer" },
];

export const REQUIREMENTS: { group: string; items: [string, string][] }[] = [
  {
    group: "EER",
    items: [
      ["Supertype/subtype", "CLUB STAFF → COACH, MEDICAL STAFF, SCOUT"],
      ["M:N + associative", "PLAYER–CLUB arası CONTRACT (tarih, maaş, forma no); bonus: MatchLineup"],
      ["Unary", "ClubStaff.ReportsToStaffID"],
      ["Weak entity", "MATCH EVENT, PK (MatchID, EventSeq)"],
      ["Çoklu ilişki", "MATCH: HomeClubID ve AwayClubID"],
      ["Composite / multivalued / derived", "FullName, Address / PlayerNationality / Age, puan"],
    ],
  },
  {
    group: "Fiziksel",
    items: [
      ["CASCADE / NO ACTION", "MatchEvent → Match / Contract → Club, Match → Referee"],
      ["3 CHECK", "Minute 1–130, EventType listesi, Home ≠ Away, EndDate > StartDate"],
      ["2 DEFAULT, 2 UNIQUE", "Status, ChangedAt / ClubName, LicenseNo, SeasonName"],
      ["Auto-increment + composite PK", "PlayerID, MatchID / (MatchID, EventSeq)"],
      ["2 indeks", "Match(SeasonID, MatchDate), MatchEvent(PlayerID, EventType)"],
      ["Veri", "Her tablo 10+, Match ve MatchEvent 40+, NULL ve uç durumlar"],
    ],
  },
  {
    group: "Nesneler",
    items: [
      ["2 view", "vw_LeagueTable, vw_ActiveContracts (WITH CHECK OPTION)"],
      ["2 procedure", "sp_RecordMatchEvent (INSERT), sp_GetTopScorers"],
      ["Function", "fn_MatchPoints, Q13'te kullanılır"],
      ["Trigger", "Contract.Salary → ContractSalaryLog"],
      ["Transaction", "Transfer: eski sözleşme + yeni sözleşme + Transfer kaydı"],
      ["Güvenlik", "MatchOfficial rolü: INSERT var, DELETE yok"],
    ],
  },
];

export const QUERIES: { no: string; cat: string; q: string; who: "k4" | "k5" }[] = [
  { no: "Q01", cat: "Filtreleme", q: "Adı \"Kaya\" ile başlayan, 1998–2002 doğumlu oyuncular", who: "k4" },
  { no: "Q02", cat: "Filtreleme", q: "Hangi şehirlerde stadyum var? (DISTINCT)", who: "k4" },
  { no: "Q03", cat: "Filtreleme", q: "En yüksek maaşlı 10 aktif sözleşme (TOP, IN)", who: "k4" },
  { no: "Q04", cat: "Join", q: "Sezon fikstürü: ev, deplasman, stadyum, hakem (3+ tablo)", who: "k4" },
  { no: "Q05", cat: "Join", q: "Tüm oyuncular ve varsa kulüpleri (LEFT JOIN)", who: "k4" },
  { no: "Q06", cat: "Join", q: "Maç yönetmemiş hakemler (FULL OUTER / eşleşmeyen)", who: "k4" },
  { no: "Q07", cat: "Join", q: "Personel ve yöneticisi (SELF JOIN)", who: "k4" },
  { no: "Q08", cat: "Küme + CASE", q: "Sarı ve kırmızı kart görenler tek listede (UNION)", who: "k4" },
  { no: "Q09", cat: "Küme + CASE", q: "Maçları G/B/M olarak etiketle (CASE)", who: "k4" },
  { no: "Q10", cat: "Küme + CASE", q: "Ertelenmiş maçta \"Oynanmadı\" (COALESCE/NULLIF)", who: "k4" },
  { no: "Q11", cat: "Ek", q: "Ev sahibi avantajı: ev ve deplasman galibiyet oranı", who: "k4" },
  { no: "Q12", cat: "Toplama", q: "Maç başına 2.5'ten fazla gol atan kulüpler (HAVING)", who: "k5" },
  { no: "Q13", cat: "Toplama", q: "Sezon lig tablosu: O, G, B, M, AG, YG, averaj, puan", who: "k5" },
  { no: "Q14", cat: "Toplama", q: "Maç başına en çok kırmızı kart veren hakemler", who: "k5" },
  { no: "Q15", cat: "Toplama", q: "Aylık gol sayısı, sözleşmelerin kalan günü (tarih fonk.)", who: "k5" },
  { no: "Q16", cat: "Alt sorgu", q: "Hiç gol atmamış forvetler (NOT IN)", who: "k5" },
  { no: "Q17", cat: "Alt sorgu", q: "Kırmızı kart görmüş oyuncuların kulüpleri (EXISTS)", who: "k5" },
  { no: "Q18", cat: "Alt sorgu", q: "Kulübünün ortalamasından fazla kazananlar (correlated)", who: "k5" },
  { no: "Q19", cat: "Alt sorgu", q: "3 sezonda 1'den fazla kulüp değiştirenler; gol krallığı ilk 5 (derived + ANY/ALL)", who: "k5" },
  { no: "Q20", cat: "Veri değişikliği", q: "Sözleşmesi 6 aydan az kalanlara %10 zam (UPDATE)", who: "k5" },
  { no: "Q21", cat: "Veri değişikliği", q: "Eski ve iptal edilmiş maçları sil (DELETE, CASCADE görünür)", who: "k5" },
  { no: "Q22", cat: "MERGE", q: "Federasyon lisans listesini Player ile eşitle", who: "k5" },
  { no: "Q23", cat: "Bonus", q: "Oyuncu başına toplam dakika, ilk 11 oranı (MatchLineup)", who: "k4" },
];

/** Day 1 in detail: the morning agenda, the locked table list, what each person hands over and the evening check. */
export const D1_DETAIL = {
  agenda: [
    ["0:00–0:15", "Rolleri kesinleştir. Herkes bu sayfadaki K kartına adını yazar; WhatsApp grubu ve Drive klasörü açılır.", "Herkes"],
    ["0:15–0:45", "Yönergeyi birlikte oku: Gereksinimler bölümündeki zorunlu öğeler ve Ek A kontrol listesi. Anlaşılmayan madde K1'in TA sorularına eklenir.", "K1 yönetir"],
    ["0:45–1:30", "14 kararı tek tek ver (Kararlar bölümü). Karar değişirse sayfadaki yorumlara yazılır.", "Herkes"],
    ["1:30–1:50", "17 tabloyu kilitle: her tablonun PK'si ve hangi zorunlu öğeyi karşıladığı tahtaya yazılır.", "K2 · K3"],
    ["1:50–2:00", "Gün içi teslim saatleri: 16:00 ara kontrol, akşam toplantısının saati. Herkes kendi görevini panoda Sürüyor yapar.", "Herkes"],
  ] as [string, string, string][],
  tables: [
    ["Season", "SeasonID", "3 sezon; SeasonName UNIQUE"],
    ["Club", "ClubID", "ClubName UNIQUE"],
    ["Stadium", "StadiumID", "Composite Address; Q02 şehirler"],
    ["Player", "PlayerID (identity)", "Composite FullName, derived Age"],
    ["PlayerNationality", "(PlayerID, Nationality)", "Multivalued özellik"],
    ["Contract", "ContractID + UNIQUE(PlayerID, ClubID, StartDate)", "Player–Club M:N associative; EndDate > StartDate"],
    ["Transfer", "TransferID", "Transaction'da yazılır"],
    ["Referee", "RefereeID", "LicenseNo UNIQUE"],
    ["Match", "MatchID (identity)", "HomeClubID ve AwayClubID, Home ≠ Away"],
    ["MatchEvent", "(MatchID, EventSeq)", "Weak entity, CASCADE; Minute 1–130"],
    ["MatchLineup", "(MatchID, PlayerID)", "Player–Match M:N; IsStarter, Position, MinutesPlayed"],
    ["ClubStaff", "StaffID", "Supertype, StaffType; unary ReportsToStaffID"],
    ["Coach", "StaffID (PK + FK)", "Subtype"],
    ["MedicalStaff", "StaffID (PK + FK)", "Subtype"],
    ["Scout", "StaffID (PK + FK)", "Subtype"],
    ["ContractSalaryLog", "LogID", "Trigger yazar; ChangedAt DEFAULT"],
    ["Stg_PlayerRegistration", "LicenseNo", "Federasyon listesi, MERGE kaynağı"],
  ] as [string, string, string][],
  deliverables: [
    { who: "k1", items: [
      "İşletme tanımı 1–2 sayfa: lig ne yapıyor, veritabanını kim kullanıyor, hangi kararları destekliyor",
      "En az 15 iş kuralı, BR01'den numaralı; her kural bir tabloya ya da kısıta bağlanır (ör. BR07 → CHECK Home ≠ Away)",
      "En az 5 yönetici sorusu; her biri bir sorgu numarasına eşlenir (ör. lig tablosu → Q13)",
      "Drive: yönergedeki ZIP yapısına göre klasörler; Google Docs rapor şablonu bölüm başlıklarıyla",
      "TA'ya veritabanı adı ve belirsiz maddeler için tek bir e-posta",
    ], done: "İş kuralları ve yönetici soruları Drive'da, ekip okudu" },
    { who: "k2", items: [
      "draw.io'da crow's foot, 17 tablonun hepsi aynı diyagramda",
      "ClubStaff supertype → Coach, MedicalStaff, Scout: disjoint + total, discriminator StaffType",
      "MatchEvent weak entity, Match'e tanımlayıcı ilişkiyle bağlı",
      "Unary ReportsTo, Player–Club (Contract) ve Player–Match (MatchLineup) M:N, Match'ten Club'a iki ayrı ilişki (Home/Away)",
      "Composite FullName ve Address, multivalued Nationality, derived Age; her ilişkide min/max kardinalite",
      "16:00'da taslak PNG Drive'a",
    ], done: "Akşam toplantısında EER Ek A'dan geçti" },
    { who: "k3", items: [
      "EER'den ilişkisel şema: Tablo(PK altı çizili, FK işaretli), 17 tablo",
      "Her FK için ON DELETE seçimi notu: MatchEvent → Match CASCADE, Contract → Club ve Match → Referee NO ACTION",
      "Kısıt aday listesi: 3+ CHECK, 2 DEFAULT, 2+ UNIQUE, identity ve composite PK, 2 indeks (Gereksinimler bölümü)",
      "Eski derslerde WITH CHECK OPTION ve CREATE INDEX slaytlarını bul, sayfa numarasını yaz",
    ], done: "Şema v1 Drive'da, 2. gün sabahı 01_create.sql'e hazır" },
    { who: "k4", items: [
      "Sheets'te her tablo için bir sayfa ve hedef satır sayısı: her tablo 10+, Match ve MatchEvent 40+",
      "10 kurgu Anadolu kulübü (şehir, stadyum), 3 sezon, 60+ oyuncu, hakemler",
      "Uç durumlar: kulübü olmayan oyuncu (Q05), maç yönetmemiş hakem (Q06), gol atmamış forvet (Q16), ertelenmiş maç (Q10), 6 aydan az kalan sözleşme (Q20), 2+ kulüp değiştiren oyuncu (Q19), iptal edilmiş eski maç (Q21), lisans listesinde olup Player'da olmayan kayıt (Q22)",
      "UNION, CASE, COALESCE/NULLIF slaytlarını bul",
    ], done: "Veri planı K5'in listesiyle karşılaştırıldı, eksik yok" },
    { who: "k5", items: [
      "Q01–Q23 için tablo: kullandığı tablolar, gereken kolonlar, sonucun boş çıkmaması için gereken veri",
      "16:00'ya kadar listeyi K4'e ilet; şemada eksik kolon varsa K3'e",
      "MERGE slaytlarını bul; Q22 için Stg_PlayerRegistration kolonlarını K3 ile netleştir",
    ], done: "Her sorgunun ihtiyacı şemada ve veri planında var" },
  ] as { who: Exclude<Who, "all">; items: string[]; done: string }[],
  evening: [
    "K2 EER'i ekranda gösterir; Ek A'daki EER maddeleri tek tek işaretlenir",
    "K3 şemayı gösterir; her FK ve kısıt bir iş kuralına bağlanıyor mu bakılır (K1)",
    "K5 sorgu listesinden şemada eksik kolon ya da tablo var mı söyler; K4 veri planında karşılığını gösterir",
    "Tasarım kilitlenir: bundan sonra tablo ya da kolon değişikliği yalnız grup onayıyla ve yorumlara yazılarak",
    "Herkes katkı ve AI kullanımı için 2 satır not düşer, görevlerini panoda Bitti yapar",
  ],
};

export const BONUS: { text: string; who: string }[] = [
  { text: "MatchLineup tablosu: ikinci M:N (Player–Match; IsStarter, Position, MinutesPlayed)", who: "K2 · K3 · K4" },
  { text: "Q23: oyuncu başına dakika ve ilk 11 oranı", who: "K4" },
  { text: "Q19'da ANY/ALL", who: "K5" },
  { text: "WHILE döngüsü / cursor: sezon fikstürü veya sezon sonu özeti", who: "K3" },
  { text: "Table-valued function: fn_ClubSquad(@ClubID, @Date)", who: "K3" },
  { text: "DDL trigger: tablo DROP/ALTER'ı engeller (ders 12, slayt 75–76); 05'in en sonunda", who: "K2" },
];

export const LECTURE12: [string, string, string][] = [
  ["Stored procedure", "42–60", "K3"],
  ["View", "50–54", "K3"],
  ["Trigger (maaş logu 68–70)", "63–76", "K2"],
  ["Function", "77–81", "K3"],
  ["Transaction, ACID", "82–87, 100–102", "K2"],
  ["GRANT / REVOKE", "118", "K2"],
];

export const WORKSPACE: [string, string][] = [
  ["SQL 01–05", "Drive \"3_SQL\" klasörü (Git bilen varsa GitHub); her dosyanın tek sahibi"],
  ["Rapor", "Tek Google Docs; herkes kendi başlığının altına yazar"],
  ["EER", "draw.io dosyası Drive'da; yalnız K2 düzenler"],
  ["Veri planı", "Google Sheets (K4)"],
  ["Ekran görüntüleri", "Drive \"screenshots\"; adı Q07.png gibi"],
  ["Slaytlar", "Google Slides (K5)"],
  ["İletişim", "WhatsApp + her sabah 15 dk"],
];

export const MERGE_RULES: string[] = [
  "01_create.sql ortak temeldir: tablo ve kolon adları orada ne ise herkes ona uyar.",
  "Herkes kendi boş DB'sinde 01 + 02'yi çalıştırıp kendi kısmını onun üzerinde yazar.",
  "Sorgular kendi numarasına yapıştırılır: Q01–Q11 + Q23 K4, Q12–Q22 K5.",
  "K2'nin trigger, transaction ve güvenlik kodlarını K3, 04 ve 05'e ekler.",
  "Her akşam K3 yeni boş DB'de 01 → 05'i sırayla çalıştırır; hata düzelmeden gün kapanmaz.",
  "Şema değişikliği önce gruba yazılır; K3 01'i, K4 veriyi, sorgu sahipleri sorgularını günceller.",
  "ZIP'i yalnız K1 yükler; ikinci yükleme sıfır not demek.",
];

export const TALK: { time: string; part: string; who: string }[] = [
  { time: "0:00–1:00", part: "Lig, problem, yönetici soruları", who: "K1" },
  { time: "1:00–2:00", part: "EER ve tasarım kararları", who: "K2" },
  { time: "2:00–3:00", part: "Şema ve normalizasyon", who: "K3" },
  { time: "3:00–4:15", part: "Canlı demo: Q13, Q07, Q19", who: "K4" },
  { time: "4:15–5:00", part: "Procedure + trigger demosu, sonuç", who: "K5" },
];

export const QA: string[] = [
  "Contract neden 1:N değil de M:N ve neden zaman damgalı?",
  "MatchEvent neden weak entity; PK'si nedir?",
  "Match hangi normal formda? Skoru neden saklamıyoruz?",
  "Supertype/subtype'ı nasıl tabloya çevirdik; disjoint/total ne demek?",
  "Hangi FK CASCADE, hangisi NO ACTION ve neden?",
  "\"Q13'ü sadece geçen ayın maçlarını gösterecek şekilde değiştir\"",
  "Transaction neden gerekli; transfer yarıda kalırsa ne olur?",
];

export const RISKS: [string, string][] = [
  ["Script boş DB'de hata veriyor", "O dosyanın kapsadığı gereksinimler sıfır puan → 2. ve 3. gün akşamı tam test"],
  ["Tasarım 3. gün değişiyor", "DDL, veri, sorgular yeniden yazılır → 1. gün akşamı kilit; değişiklik K2 + K3 onayıyla"],
  ["Veri uç durum içermiyor", "OUTER JOIN, NOT EXISTS, HAVING boş döner → K5 ihtiyaçlarını 2. gün öğlen K4'e verir"],
  ["Bir üye kendi alanı dışını bilmiyor", "Q&A'de bireysel puan kaybı → her akşam anlatma oturumu"],
  ["Birden fazla kişi ZIP yüklüyor", "Sıfır not → yalnız K1 yükler"],
  ["ZIP son güne kalıyor", "LMS/internet sorunu → iç hedef 14.12 akşamı, en geç 15.12"],
];

export const CHECKLIST: { id: string; area: string; text: string }[] = [
  { id: "ck-analiz", area: "Analiz", text: "İşletme tanımı, 15+ iş kuralı, 5+ yönetici sorusu" },
  { id: "ck-eer", area: "EER", text: "8+ entity, supertype/subtype (completeness, disjointness, discriminator), M:N + associative, unary, weak, composite/multivalued/derived, min/max kardinalite" },
  { id: "ck-iliskisel", area: "İlişkisel", text: "PK/FK işaretli, mapping açıklaması, 3 tablo FD, adım adım normalizasyon, hepsi 3NF" },
  { id: "ck-fiziksel", area: "Fiziksel", text: "DB adı, 10+ tablo, veri sözlüğü, CASCADE + NO ACTION, 3 CHECK, 2 DEFAULT, 2 UNIQUE, NOT NULL, auto-increment, composite PK, 2 indeks gerekçeli" },
  { id: "ck-veri", area: "Veri", text: "Her tablo 10+, Match ve MatchEvent 40+, NULL ve uç durumlar, 3 reddedilen ifade" },
  { id: "ck-sorgu", area: "Sorgular", text: "20+ sorgu 4 parçalı formatta, tüm kategoriler, numaralar script ile aynı" },
  { id: "ck-nesne", area: "Nesneler", text: "2 view (1 WITH CHECK OPTION), 2 procedure, function, trigger, transaction (COMMIT + ROLLBACK), GRANT/REVOKE" },
  { id: "ck-bonus", area: "Bonus", text: "MatchLineup, Q19 ANY/ALL, Q23, 05_bonus.sql (WHILE/cursor, fn_ClubSquad, DDL trigger)" },
  { id: "ck-dosya", area: "Dosyalar", text: "Report PDF, EER PNG + drawio, 01–05 boş DB'de test edildi, DBeaver export, slaytlar PDF, ZIP adı doğru" },
  { id: "ck-rapor", area: "Rapor", text: "Katkı tablosu herkesçe onaylı, AI kullanım beyanı, ekler hariç en fazla 20 sayfa" },
];

/** Page sections that take comments: [id, label]. */
export const COMMENT_SECTIONS: [string, string][] = [
  ["ekip", "Ekip"],
  ["d1", "1. Gün"],
  ["d2", "2. Gün"],
  ["d3", "3. Gün"],
  ["d4", "4. Gün"],
  ["d5", "15–17 Aralık"],
  ["kararlar", "Kararlar"],
  ["gereksinimler", "Gereksinimler"],
  ["sorgular", "Sorgular"],
  ["bonus", "Bonus"],
  ["ortam", "Çalışma ortamı"],
  ["sunum", "Sunum"],
  ["kontrol", "Son kontrol"],
];

export const NAME_KEYS = ROLES.map((r) => `n:${r.id}`);
export const TASK_KEYS = DAYS.flatMap((d) => d.tasks.map((t) => `t:${t.id}`));
export const CHECK_KEYS = CHECKLIST.map((c) => `c:${c.id}`);
export const STATE_KEYS: ReadonlySet<string> = new Set([...NAME_KEYS, ...TASK_KEYS, ...CHECK_KEYS]);

/** Stored value for "no name": the comments table needs at least 2 characters in body. */
export const EMPTY_NAME = "__";
export const TEAM_NAME_MAX = 24;
