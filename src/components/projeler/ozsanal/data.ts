/**
 * Content for the Özşanal CASE #001 working page. Qualitative scores and examples are drafts;
 * no real Özşanal figures (CRM, Meta) are published here.
 */

export type Layer = "L1" | "L2" | "L3" | "L4" | "L5";
export type Today = "var" | "kismi" | "yok" | "teyit";

export const LAYERS: { id: Layer; name: string; text: string; evidence: number; color: string }[] = [
  { id: "L1", name: "Kesin eşleşme", text: "Kişi bazında, ortak bir anahtarla (talep ID'si, kod).", evidence: 4, color: "#0F9D8A" },
  { id: "L2", name: "Platform eşleşmesi", text: "Hash'lenmiş satış Meta ve Google'a gider, eşleştirmeyi platform yapar.", evidence: 3, color: "#3D6BFF" },
  { id: "L3", name: "Olasılıksal eşleşme", text: "Benzerlik puanıyla aday eşleşme; denetim gerekir.", evidence: 2, color: "#F2A541" },
  { id: "L4", name: "Toplu ölçüm ve deney", text: "Kontrol grubuyla, kişi bilgisi olmadan: lift, geo, sayaç, halka testi.", evidence: 5, color: "#8E44EC" },
  { id: "L5", name: "Pazarlama karması modeli", text: "Zaman serisi modeli; deneylerle kalibre edilir.", evidence: 3, color: "#6B7280" },
];

export const STAGES: { n: number; name: string; touch: string; events: string; level: string; today: Today }[] = [
  { n: 0, name: "Taban", touch: "TV, broşür, tavsiye, mevcut müşteri", events: "—", level: "Toplu", today: "teyit" },
  { n: 1, name: "Gösterim", touch: "Meta, Google, YouTube, organik sosyal", events: "ad_impression", level: "Platform", today: "var" },
  { n: 2, name: "Etkileşim", touch: "Tıklama, video, yorum, profil", events: "ad_click", level: "Platform", today: "kismi" },
  { n: 3, name: "Dijital varış", touch: "Yönlendirme sayfası, site, e-ticaret, Haritalar", events: "lp_view · share_click", level: "Anonim cihaz", today: "var" },
  { n: 4, name: "Dijital talep", touch: "Form, WhatsApp, DM, JivoChat, çağrı merkezi", events: "lead_submit · chat_start", level: "Kişi", today: "kismi" },
  { n: 5, name: "Mağaza ziyareti", touch: "Sayılan (sayaç) / tanınan (QR, kod, Wi-Fi)", events: "store_visit_counted · _identified", level: "Toplu / kişi", today: "yok" },
  { n: 6, name: "Taksit değerlendirmesi", touch: "Uygun / uygun değil / vazgeçti", events: "installment_check", level: "Kişi (güçlü)", today: "teyit" },
  { n: 7, name: "Satış", touch: "Mağaza, farklı mağaza, e-ticaret", events: "purchase · code_redeemed", level: "Kişi", today: "var" },
  { n: 8, name: "Satış sonrası", touch: "Memnuniyet, tekrar alım", events: "refund · cancel", level: "Kişi", today: "teyit" },
];

export const TODAY_LABEL: Record<Today, { label: string; color: string }> = {
  var: { label: "Var", color: "#0F9D8A" },
  kismi: { label: "Kısmi", color: "#F2A541" },
  yok: { label: "Yok", color: "#E5484D" },
  teyit: { label: "Teyit", color: "#8B8FA3" },
};

export const CROSS = [
  { name: "Cihaz", text: "Telefonda görüp bilgisayardan başvurmak" },
  { name: "Hane", text: "Reklamı gören ile satın alan farklı kişiler" },
  { name: "Zaman", text: "Gecikmeli alım, mevsim, bayram dönemleri" },
  { name: "Rıza", text: "Çerez reddi, iOS izni, pazarlama izni" },
];

export type CustomerType = { id: string; path: string; stages: number[]; layers: Layer[]; by: string[] };

export const TYPES: CustomerType[] = [
  { id: "P1", path: "Gördü, hiçbir şey yapmadı", stages: [1], layers: ["L4"], by: ["Destek"] },
  { id: "P2", path: "Gördü, mağazaya sessizce geldi, almadı", stages: [1, 5], layers: ["L4"], by: ["Destek"] },
  { id: "P3", path: "Gördü, taksit değerlendirmesine girdi, almadı", stages: [1, 5, 6], layers: ["L2"], by: ["Destek"] },
  { id: "P4", path: "Gördü, tıklamadı, mağazadan aldı", stages: [1, 5, 7], layers: ["L2", "L4"], by: ["Destek", "A2"] },
  { id: "P5", path: "Sayfaya geldi, ayrıldı", stages: [1, 2, 3], layers: ["L2", "L4"], by: ["Destek"] },
  { id: "P6", path: "Sayfaya geldi, form yok, sessiz ziyaret", stages: [1, 2, 3, 5], layers: ["L1", "L3", "L4"], by: ["B2"] },
  { id: "P7", path: "Sayfaya geldi, form yok, mağazada aldı", stages: [1, 2, 3, 5, 7], layers: ["L1", "L2"], by: ["B2", "A1"] },
  { id: "P8", path: "Talep bıraktı, ulaşılamadı", stages: [1, 2, 3, 4], layers: ["L1"], by: ["A1", "B"] },
  { id: "P9", path: "Talep, mağazaya geldi, almadı", stages: [1, 2, 3, 4, 5, 6], layers: ["L1"], by: ["A1", "A2", "B"] },
  { id: "P10", path: "Talep, aynı ya da farklı mağazada aldı", stages: [1, 2, 3, 4, 5, 7], layers: ["L1"], by: ["A1", "A2", "B"] },
  { id: "P11", path: "Talep ya da reklam sonrası online aldı", stages: [1, 2, 3, 4, 7], layers: ["L1", "L2"], by: ["A1"] },
  { id: "P12", path: "WhatsApp, DM ya da telefonla başladı", stages: [1, 2, 4, 7], layers: ["L1", "L2"], by: ["A1", "B1"] },
  { id: "P13", path: "Gören başka, alan başka (hane)", stages: [1, 7], layers: ["L3"], by: ["A2", "B1"] },
  { id: "P14", path: "Cihaz değiştirdi", stages: [1, 2, 3, 4], layers: ["L1", "L2"], by: ["Destek", "A1"] },
  { id: "P15", path: "Mevcut müşteri, reklamdan sonra yine aldı", stages: [0, 1, 7], layers: ["L2", "L4"], by: ["Destek"] },
  { id: "P16", path: "Rıza vermedi", stages: [1, 3, 7], layers: ["L4", "L5"], by: ["Destek"] },
  { id: "P17", path: "Reklam görmeden geldi (taban)", stages: [0, 5, 7], layers: ["L4", "L5"], by: ["Kontrol"] },
  { id: "P18", path: "Google Arama ya da Haritalar, mağaza", stages: [1, 3, 5], layers: ["L2"], by: ["Destek"] },
  { id: "P19", path: "Aldı, sonra iade ya da iptal etti", stages: [7, 8], layers: ["L1"], by: ["A1", "B"] },
];

export type Scenario = {
  id: string;
  group: "A" | "B";
  name: string;
  gap: string;
  problem: string;
  brief: string;
  persona: string;
  flow: [verb: string, text: string][];
  tools: string[];
  kpi: string;
  control: string;
  watch: string;
};

/** Brief baselines (s.5, s.6): every sub-scenario builds on these. */
export const BASES = {
  A: { name: "Kurallı eşleştirme", text: "Talep ID, CRM ID, doğrulanmış e-posta, telefon" },
  B: { name: "Form kodu", text: "T-Soft formu → tekil kod → SMS → kasada doğrulama → Nebim" },
};

export const SCENARIOS: Scenario[] = [
  {
    id: "A1", group: "A", name: "Kanal izleri", gap: "Farklı kanal, farklı numara",
    problem: "Aynı kişi formdan bir numarayla, WhatsApp'tan başka bir numarayla, mağazaya üçüncü bir numarayla gelir. Telefon tek anahtar olunca bağ kopar.",
    brief: "Brif s.3: eksik / farklı numara", persona: "zeynep",
    flow: [
      ["Etiketle", "Reklam linkine kaynak etiketi; WhatsApp hazır mesajına talep kodu"],
      ["Kaydet", "Form, WhatsApp, JivoChat ve çağrı merkezi talebi aynı talep ID'siyle CRM'e yazılır"],
      ["Sorgula", "Mağazada telefon yerine ad + talep ID ya da CRM ID ile kayıt bulunur"],
      ["Bağla", "Satış Nebim'de talep ID'ye bağlanır"],
    ],
    tools: ["T-Soft gizli alanları (UTM, tıklama kimliği)", "WhatsApp Business API", "JivoChat webhook", "Çağrı merkezi kaydı", "CRM talep ID", "Nebim satış alanı"],
    kpi: "Eşleşen satış ÷ talep bırakanların satışı; telefon dışı anahtarla eklenen pay ayrı",
    control: "Atıf yalnızca kesin anahtarla; benzer isimle otomatik atıf yok",
    watch: "Kanal API erişimleri teyit edilmeli",
  },
  {
    id: "A2", group: "A", name: "Kimlik grafiği", gap: "Gören başka, alan başka",
    problem: "Aynı kişi birkaç kez başvurur, bir telefon ailede ortak kullanılır, reklamı gören ile satın alan farklı kişidir. Kayıtlar dağınık kalır.",
    brief: "Brif s.5: aynı isim, ortak telefon, tekrar başvuru", persona: "hane",
    flow: [
      ["Topla", "Telefon, e-posta, talep ID, CRM ID ve cihaz: her biri bir düğüm"],
      ["Birleştir", "Kesin bağlarla tek kişi; mükerrer başvurular tek kayda iner"],
      ["İşaretle", "Aynı adres + soyad gibi olası bağlar haneyi gösterir"],
      ["Denetle", "Belirsiz kümeler denetime düşer; doğruluk örneklemle ölçülür"],
    ],
    tools: ["CRM tekilleştirme", "Eşleştirme tabloları (kişi, hane, bağ)", "Nebim müşteri kartı", "Denetim ekranı"],
    kpi: "Mükerrer kayıt oranı, kesin eşleşme kapsamı, denetimde doğruluk",
    control: "Satış yalnızca kesin bağla atfedilir; hane bilgisi ayrı raporda içgörüdür",
    watch: "Bakım yükü ve KVKK değerlendirmesi",
  },
  {
    id: "B1", group: "B", name: "Instagram DM kodu", gap: "Instagram'da konuşur, form doldurmaz",
    problem: "Reklama yorum yapan ya da DM atan kişi form doldurmaz. Bu talep kaynağıyla birlikte kaybolur.",
    brief: "Brif s.3: Instagram DM bir temas kanalı", persona: "mehmet",
    flow: [
      ["Çağır", "Reklamda “TAKSİT yaz” çağrısı"],
      ["Yanıtla", "Yoruma otomatik DM: kişisel kod ve kısa ön başvuru linki"],
      ["Doğrula", "Kasada kod girilir: geçerli, süresi dolmuş ya da kullanılmış"],
      ["Bağla", "Kod, DM talebine ve Nebim satışına bağlanır"],
    ],
    tools: ["Instagram API (yorum ve mesaj izni)", "Kod üretim servisi", "T-Soft ön başvuru sayfası", "Nebim kod alanı", "Personel ekranı"],
    kpi: "Kodla doğrulanan satış ÷ DM ile kod verilen kişi",
    control: "Kod tekil, süreli ve tek kullanımlık; başkasına devri tek sefer ve kayıtlı",
    watch: "DM istekler klasörüne düşebilir; Meta izni gerekir",
  },
  {
    id: "B2", group: "B", name: "Formsuz ön başvuru kodu", gap: "Sayfaya gelir, form doldurmaz",
    problem: "Sayfaya gelip form doldurmayan kişi sonra mağazaya gelse bile reklamla bağı kurulamaz.",
    brief: "E-posta: form doldurmayan da ölçülmeli", persona: "ayse",
    flow: [
      ["Ver", "Sayfada tek dokunuşla kod: kişisel veri istemeden tekil ön başvuru ID'si"],
      ["Hatırlat", "Kod telefon cüzdanına eklenir; mağazadaki raf QR'ı aynı akışı başlatır"],
      ["Doğrula", "Kasada kod okunur, müşteri o anda kaydedilir"],
      ["Bağla", "Ön başvuru ID'si Nebim satışına bağlanır"],
    ],
    tools: ["T-Soft sayfa bileşeni", "Kod üretim servisi", "Apple / Google Wallet kartı", "Mağaza QR'ı", "Nebim kod alanı"],
    kpi: "Kodla doğrulanan mağaza satışı ÷ sayfa görüntülemesi; koruyucu: form sayısı",
    control: "Kod tek bir ön başvuruya bağlı ve tekil; formu engellemez",
    watch: "Form sayısını düşürebilir; A/B ile izlenir",
  },
];

export const CRITERIA = ["Doğruluk", "Operasyon", "Güvenlik", "Bakım", "Rapor", "Kapsam", "Hane"] as const;

export const OPTIONS: { id: string; name: string; s: number[]; inno: number }[] = [
  { id: "A-α", name: "Kurallı eşleştirme", s: [5, 5, 4, 4, 5, 2, 1], inno: 1 },
  { id: "A-β", name: "Olasılıksal eşleştirme", s: [3, 5, 3, 3, 3, 3, 3], inno: 2 },
  { id: "A-γ", name: "Kimlik grafiği + hane", s: [4, 4, 3, 2, 4, 4, 5], inno: 4 },
  { id: "A-δ", name: "Kasada personel sorgusu", s: [4, 2, 4, 3, 4, 2, 2], inno: 1 },
  { id: "A-ε", name: "Kanal referansları", s: [5, 4, 4, 4, 5, 3, 1], inno: 4 },
  { id: "A-ζ", name: "SMS ile geri bağlama", s: [4, 5, 3, 4, 4, 3, 2], inno: 5 },
  { id: "A-η", name: "Platform eşleşmesi", s: [3, 5, 2, 4, 3, 4, 1], inno: 2 },
  { id: "A-θ", name: "Mikro bölge halkası", s: [3, 4, 5, 3, 3, 5, 2], inno: 4 },
  { id: "B-α", name: "Form kodu", s: [5, 3, 4, 4, 5, 2, 1], inno: 1 },
  { id: "B-β", name: "Sayfa kodu", s: [4, 3, 5, 4, 4, 4, 2], inno: 3 },
  { id: "B-γ", name: "Yoruma otomatik DM", s: [5, 4, 4, 3, 5, 3, 1], inno: 5 },
  { id: "B-δ", name: "Mağaza QR'ı", s: [4, 4, 4, 3, 4, 3, 2], inno: 4 },
  { id: "B-ε", name: "Paylaşım kodu", s: [4, 4, 4, 4, 4, 2, 5], inno: 4 },
  { id: "B-η", name: "Cüzdan kartı", s: [5, 4, 4, 3, 4, 2, 1], inno: 4 },
  { id: "B-θ", name: "Telefonla kod sorgusu", s: [4, 2, 3, 4, 4, 1, 1], inno: 1 },
];

export const TESTS = [
  {
    id: "A", title: "A testi: aynı kayıt, üç yöntem", unit: "Eşleştirilmiş karşılaştırma (aynı veri)",
    arms: ["Kontrol", "A1", "A2"],
    rows: [
      ["Hipotez", "A2, A1'e göre ölçüm kapsamını artırır ve doğruluğu kabul edilebilir sınırın altına düşürmez."],
      ["Değişken", "Eşleştirme yöntemi; müşteri deneyimi değişmez, bu yüzden rastgele bölme yerine aynı kayıtlar karşılaştırılır."],
      ["Birincil KPI", "Ölçüm kapsamı = eşleşen net satış ÷ toplam net satış"],
      ["Doğruluk", "Denetim örneklemi + B kodlarıyla doğrulanmış satışlar referans"],
      ["Durdurma", "Denetim örneklemi tamamlanınca; doğruluk eşiğin altındaysa A2'nin olası katmanı kapanır"],
      ["Yorumlama", "Kapsam artıyor ve doğruluk korunuyorsa A2; değilse A1, hane katmanı yalnızca içgörü"],
    ],
  },
  {
    id: "B-I", title: "B-I testi: sayfa akışı", unit: "Ziyaretçi bazında %50 / %50",
    arms: ["Kontrol: form → kod", "B2: kod hemen, form isteğe bağlı"],
    rows: [
      ["Hipotez", "B2, sayfa başına doğrulanmış mağaza satışını artırır, nitelikli talebi önemli ölçüde düşürmez."],
      ["Sabitler", "Kreatif, teklif, dönem, yerleşim, kitle, mağazalar (brif s.11)"],
      ["Birincil KPI", "Kodla doğrulanmış mağaza satışı ÷ sayfa görüntülemesi"],
      ["Koruyucu", "Nitelikli talep oranı, kasadaki ek süre, kod suistimali"],
      ["Durdurma", "Örneklem ve ürün penceresi dolunca; koruyucu sınır aşılırsa erken"],
      ["Yorumlama", "Satış ölçümü artıp talep korunuyorsa B2; fark yoksa daha basit olan kontrol"],
    ],
  },
  {
    id: "B-II", title: "B-II testi: sosyal kod", unit: "Reklam seti bazında",
    arms: ["Aynı kreatif, DM çağrısız", "B1: “TAKSİT yaz” çağrılı"],
    rows: [
      ["Hipotez", "DM çağrısı, etkileşimi satışa bağlanabilir hâle getirir ve nitelikli talebi artırır."],
      ["Değişken", "Yalnızca reklam metnindeki çağrı (tek değişken kuralı, brif s.12)"],
      ["Birincil KPI", "Kodla doğrulanmış satış ÷ erişim"],
      ["İkincil", "Yoruma DM dönüşümü, link açılma, kod aktarımı (hane)"],
      ["Durdurma", "Örneklem ve pencere dolunca"],
      ["Yorumlama", "Ek satış ve kapsam artıyorsa DM akışı kalıcı olur"],
    ],
  },
];

export const KPI_TREE: { group: string; color: string; items: string[] }[] = [
  { group: "Kapsam ve kimlik", color: "#0F9D8A", items: ["Ölçüm kapsamı (L1/L2/L3)", "Kimlik birleştirme oranı", "Kanal tekilliği", "WhatsApp referans yakalama"] },
  { group: "Dijital huni", color: "#3D6BFF", items: ["Nitelikli talep oranı", "Yoruma DM dönüşümü", "Paylaşım oranı"] },
  { group: "Mağaza", color: "#8E44EC", items: ["QR katılım oranı", "Reklamdan mağazaya bağlanma", "Mikro bölge payı", "Ziyaretten satışa"] },
  { group: "Satış ve içgörü", color: "#F2A541", items: ["Kesin eşleşme oranı", "Kod kullanım oranı", "Satış sonrası bağlama", "Beyan edilen reklam etkisi"] },
  { group: "Hane", color: "#E76F51", items: ["Hane aktarım oranı", "Kod aktarım oranı", "Hane eşleşmesinin ek kapsamı"] },
  { group: "Nedensellik", color: "#1B1F3B", items: ["Ek satış (lift)", "Medyan gecikme (kategori × neden)"] },
  { group: "Koruyucu", color: "#E5484D", items: ["Eşleşme doğruluğu", "Kasadaki ek süre", "Kod suistimali", "Rıza oranı", "Veri kalitesi"] },
];

export const HYPOTHESES = [
  { id: "H1", name: "Hane etkisi", test: "Aynı telefon farklı ad · paylaşım kodu" },
  { id: "H2", name: "Meta dağıtım çarpıklığı", test: "Hedefleme vs teslimat, CPM kırılımı" },
  { id: "H3", name: "Ölçüm birimi", test: "Görüntüleme yerine erişim" },
  { id: "H4", name: "CRM kayıt yanlılığı", test: "Cinsiyeti bilinmeyenlerin profili" },
  { id: "H5", name: "Kanal farkı", test: "Kadın müşterilerde dijital temas" },
  { id: "H6", name: "Ürün farkı", test: "Kategori × cinsiyet" },
  { id: "H7", name: "Hesap paylaşımı", test: "Kasada “reklamı kim gördü?”" },
  { id: "H8", name: "Dönem farkı", test: "Aynı tarih aralığı" },
];

export const RISKS: { name: string; p: 0 | 1 | 2; i: 0 | 1 | 2; avoid?: boolean }[] = [
  { name: "Beğenenleri toplu çekmek", p: 2, i: 2, avoid: true },
  { name: "Kamerayla yüz / yaş tahmini", p: 2, i: 2, avoid: true },
  { name: "Olası eşleşmede yanlış hane", p: 1, i: 2 },
  { name: "Yorumcu adını müşteriyle eşleştirme", p: 1, i: 2 },
  { name: "Platforma veri aktarımı (KVKK m.9)", p: 1, i: 1 },
  { name: "Personelin kodu girmemesi", p: 2, i: 1 },
  { name: "B2'de form sayısının düşmesi", p: 1, i: 1 },
  { name: "Kod paylaşımı ve suistimal", p: 1, i: 0 },
  { name: "DM'in istekler klasörüne düşmesi", p: 2, i: 0 },
];

export const WORK = [
  { step: "Brif", text: "17 sayfalık vaka ve e-posta: gösterimden mağazaya" },
  { step: "Araştırma", text: "Conversions API, lift, geo, WhatsApp, KVKK, Nebim" },
  { step: "Temeller", text: "10 ilke, 9 aşama, 19 müşteri tipi, 5 katman" },
  { step: "Derinleşme", text: "Hane hipotezi, zaman penceresi, birimler" },
  { step: "Senaryolar", text: "15 seçenek, puanlama, inovasyon, 4 alt senaryo" },
  { step: "Testler", text: "A, B-I, B-II test kartları, halka testi" },
  { step: "Sorular", text: "6 canlı soru + yazılı veri talebi" },
];

export const ROADMAP = [
  { n: "0", name: "Nitel görüşmeler", text: "10 alan + 2–3 almayan", state: "next" },
  { n: "1", name: "Ölçüm çerçevesi", text: "Yolculuk, tipler, sözlükler, KPI", state: "done" },
  { n: "2", name: "Senaryolar", text: "Kontrol + A1/A2, B1/B2, testler", state: "done" },
  { n: "3", name: "İlerleme sunumu", text: "Sorular ve veri talebi", state: "now" },
  { n: "4", name: "İlk analizler", text: "Gecikme, isim farkı, eşleşme oranı", state: "next" },
  { n: "5", name: "Risk ve KVKK", text: "Olasılık × etki, önlemler", state: "next" },
  { n: "6", name: "Simülasyon", text: "Sentetik veriyle karşılaştırma", state: "later" },
  { n: "7", name: "Pilot ve karar", text: "5 karar kapısı", state: "later" },
] as const;

export const QUESTIONS = [
  "Eşleşen ve eşleşmeyen başvuru–satış listesine tarihleriyle, anonim olarak erişebilir miyiz?",
  "Taksit değerlendirmesine girip almayan müşteri ne kadar, kayıt tutuluyor mu, sözleşme kimin adına?",
  "Nebim'de kasada kod alanı var mı, satış sonrası müşteriye SMS gidiyor mu?",
  "Pixel / Conversions API / Google offline kullanılıyor mu; WhatsApp API mi; özel reklam kategorisi mi?",
  "Önümüzdeki 3–4 ayın kampanya ve medya takvimi; istek dışı alınan, taksitli ürünler hangileri?",
  "10 müşteri görüşmesi için müşteriye sizin üzerinizden ulaşabilir miyiz?",
];

export const SCHEMA = [
  { table: "events", fields: ["event_id", "event_name", "ts", "channel", "creative_id", "click_id", "device_id", "consent"], note: "Olay sözlüğündeki her olay" },
  { table: "identity_node", fields: ["node_id", "node_type", "value_hash", "source"], note: "Telefon, e-posta, cihaz, IG, adres, kod" },
  { table: "identity_edge", fields: ["node_a", "node_b", "edge_type", "confidence", "source"], note: "KESİN | OLASI bağlar" },
  { table: "entity_map", fields: ["node_id", "person_id", "household_id"], note: "Kümeleme sonucu" },
  { table: "codes", fields: ["code", "prefix", "issued_to", "expires_at", "status"], note: "F · S · D · Q · P" },
  { table: "sales", fields: ["sale_id", "store_id", "category", "net_amount", "code", "person_id"], note: "Nebim, net satış" },
];

/** Fictional people for the circular journey. Steps reference STAGES by n; revisits are allowed. */
export type Persona = {
  id: string;
  name: string;
  product: string;
  color: string;
  today: "Ölçülmüyor" | "Kısmen ölçülüyor";
  fix: string;
  steps: [stage: number, day: string, text: string][];
};

export const PERSONAS: Persona[] = [
  {
    id: "ayse", name: "Ayşe, 34", product: "Robot süpürge", color: "#FF5A36", today: "Ölçülmüyor", fix: "B2 formsuz ön başvuru kodu",
    steps: [
      [1, "1. gün", "Instagram'da reklamı görür"],
      [3, "1. gün", "Sayfaya gelir, fiyata bakar, form doldurmaz"],
      [1, "4. gün", "Aynı reklamı yeniden görür"],
      [5, "6. gün", "Mağazaya uğrar, sadece bakar"],
      [5, "9. gün", "Eşiyle tekrar gelir"],
      [6, "9. gün", "Taksit değerlendirmesi uygun çıkar"],
      [7, "9. gün", "Satın alır"],
    ],
  },
  {
    id: "mehmet", name: "Mehmet, 41", product: "Televizyon", color: "#3D6BFF", today: "Kısmen ölçülüyor", fix: "B1 Instagram DM kodu",
    steps: [
      [1, "1. gün", "Reels'te reklamı görür"],
      [2, "1. gün", "“TAKSİT” yazıp yorum yapar"],
      [4, "1. gün", "DM'den gelen kişisel kodu alır"],
      [5, "3. gün", "Koduyla mağazaya gelir"],
      [7, "3. gün", "Satın alır, kod kasada okunur"],
      [8, "2. ay", "Memnuniyet mesajı ve aksesuar önerisi alır"],
      [1, "6. ay", "Ses sistemi reklamını görür, döngü yeniden başlar"],
    ],
  },
  {
    id: "hane", name: "Burak ve Elif", product: "Koltuk takımı", color: "#8E44EC", today: "Ölçülmüyor", fix: "A2 kimlik grafiği",
    steps: [
      [1, "1. gün", "Burak reklamı görür"],
      [3, "1. gün", "Sayfayı açar, linki Elif'e gönderir"],
      [3, "2. gün", "Elif aynı sayfayı kendi telefonundan açar"],
      [5, "5. gün", "Elif mağazaya gelir, kumaşlara bakar"],
      [5, "12. gün", "Birlikte tekrar gelirler"],
      [7, "12. gün", "Satış Elif'in adına yapılır"],
    ],
  },
  {
    id: "zeynep", name: "Zeynep, 27", product: "Kahve makinesi", color: "#0F9D8A", today: "Kısmen ölçülüyor", fix: "A1 kanal izleri",
    steps: [
      [1, "1. gün", "Google'da arama reklamını görür"],
      [3, "1. gün", "Sayfaya gelir"],
      [4, "1. gün", "Form doldurur, aranınca açamaz"],
      [1, "8. gün", "Instagram'da yeniden reklam görür"],
      [4, "8. gün", "Bu kez WhatsApp'tan yazar"],
      [5, "10. gün", "Başka bir mağazaya gider"],
      [7, "10. gün", "Satın alır; telefonu farklı olduğu için bugün eşleşmez"],
    ],
  },
  {
    id: "emre", name: "Emre, 22", product: "Oyun konsolu", color: "#F2A541", today: "Ölçülmüyor", fix: "B2 mağaza QR'ı",
    steps: [
      [1, "1. gün", "YouTube'da reklamı görür"],
      [3, "2. gün", "Sayfaya gelir"],
      [5, "4. gün", "Mağazada konsolu dener, raftaki QR'ı okutur"],
      [6, "4. gün", "Taksit değerlendirmesi uygun çıkmaz"],
      [1, "20. gün", "Kampanya reklamını yeniden görür"],
      [5, "23. gün", "Kefiliyle mağazaya döner"],
      [6, "23. gün", "Taksit uygun çıkar"],
      [7, "23. gün", "Satın alır"],
    ],
  },
  {
    id: "hasan", name: "Hasan, 58", product: "Kurutma makinesi", color: "#6B7280", today: "Ölçülmüyor", fix: "Halka testi (kimse tanınmadan)",
    steps: [
      [0, "Önce", "Yıllardır mağazanın müşterisi"],
      [1, "1. gün", "Facebook'ta reklamı görür, tıklamaz"],
      [5, "5. gün", "Bildiği mağazaya gelir"],
      [7, "5. gün", "Satın alır; kayıtta reklamla bağ yok"],
      [8, "1. ay", "Kurulum ve memnuniyet araması"],
    ],
  },
];
