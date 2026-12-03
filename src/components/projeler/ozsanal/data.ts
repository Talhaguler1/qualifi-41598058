/**
 * Content for the Özşanal CASE #001 working page, ordered like the brief (Çalışma Brifi 01–17).
 * No real Özşanal figures are published here: demographic differences are described by direction only.
 * Scores are qualitative drafts; people, codes and examples are fictional.
 */

/* ---------- Journey ring ---------- */

/** n = 0 is the baseline in the centre; 1–9 go clockwise. "İletişim" is the brief's s.4 contact stage. */
export const STAGES: { n: number; short: string }[] = [
  { n: 0, short: "Taban" },
  { n: 1, short: "Gösterim" },
  { n: 2, short: "Etkileşim" },
  { n: 3, short: "Sayfa" },
  { n: 4, short: "Başvuru" },
  { n: 5, short: "İletişim" },
  { n: 6, short: "Mağaza" },
  { n: 7, short: "Taksit" },
  { n: 8, short: "Satış" },
  { n: 9, short: "Satış sonrası" },
];

export type Persona = {
  id: string;
  name: string;
  product: string;
  color: string;
  /** What happens if sales are matched by phone number alone (brief s.3). Conditional, not a claim about today. */
  phoneOnly: "kurulur" | "kopar";
  why: string;
  fix: string;
  steps: [stage: number, day: string, text: string][];
};

export const PERSONAS: Persona[] = [
  {
    id: "murat", name: "Murat, 45", product: "Dizüstü bilgisayar", color: "#0F9D8A", phoneOnly: "kurulur",
    why: "Formdaki ve kasadaki telefon aynı", fix: "Temel A ve B yeterli",
    steps: [
      [1, "1. gün", "Meta reklamını görür"],
      [3, "1. gün", "Sayfaya gelir"],
      [4, "1. gün", "Formu kendi numarasıyla doldurur"],
      [5, "2. gün", "Çağrı merkezi arar, ulaşılır"],
      [6, "4. gün", "Mağazaya gelir"],
      [8, "4. gün", "Aynı numarayla satın alır"],
    ],
  },
  {
    id: "zeynep", name: "Zeynep, 27", product: "Kahve makinesi", color: "#3D6BFF", phoneOnly: "kopar",
    why: "Formda, WhatsApp'ta ve kasada farklı numaralar", fix: "A çok alanlı kural · A1 kanal izleri",
    steps: [
      [1, "1. gün", "Google arama reklamını görür"],
      [3, "1. gün", "Sayfaya gelir"],
      [4, "1. gün", "Formu iş telefonuyla doldurur"],
      [5, "2. gün", "Aranır, açamaz"],
      [1, "8. gün", "Instagram'da yeniden reklam görür"],
      [4, "8. gün", "Bu kez WhatsApp'tan yazar"],
      [6, "10. gün", "Başka bir mağazaya gider"],
      [8, "10. gün", "Kişisel numarasıyla satın alır"],
    ],
  },
  {
    id: "hane", name: "Burak ve Elif", product: "Koltuk takımı", color: "#8E44EC", phoneOnly: "kopar",
    why: "Başvuran Burak, satın alan Elif", fix: "B kod devri · A2 hane raporu",
    steps: [
      [1, "1. gün", "Burak reklamı görür"],
      [4, "1. gün", "Burak başvurur, kodu alır"],
      [6, "5. gün", "Elif mağazaya gelir, kumaşlara bakar"],
      [6, "12. gün", "Birlikte tekrar gelirler"],
      [8, "12. gün", "Satış Elif'in adına, Burak'ın koduyla"],
    ],
  },
  {
    id: "mehmet", name: "Mehmet, 41", product: "Televizyon", color: "#F2A541", phoneOnly: "kopar",
    why: "Başvuru Instagram'da, telefon yok", fix: "B1 Instagram DM kodu",
    steps: [
      [1, "1. gün", "Reels'te reklamı görür"],
      [2, "1. gün", "“TAKSİT” yazıp yorum yapar"],
      [4, "1. gün", "DM'den kişisel kod ve ön başvuru linki gelir"],
      [6, "3. gün", "Koduyla mağazaya gelir"],
      [8, "3. gün", "Satın alır, kod kasada okunur"],
      [9, "2. ay", "Memnuniyet mesajı alır"],
      [1, "6. ay", "Ses sistemi reklamını görür, döngü yeniden başlar"],
    ],
  },
  {
    id: "ayse", name: "Ayşe, 34", product: "Robot süpürge", color: "#FF5A36", phoneOnly: "kopar",
    why: "Hiç başvuru yok", fix: "B2 formsuz ön başvuru kodu",
    steps: [
      [1, "1. gün", "Instagram'da reklamı görür"],
      [3, "1. gün", "Sayfaya gelir, form doldurmaz, kodu cüzdanına ekler"],
      [1, "4. gün", "Aynı reklamı yeniden görür"],
      [6, "6. gün", "Mağazaya uğrar, sadece bakar"],
      [6, "9. gün", "Eşiyle tekrar gelir"],
      [7, "9. gün", "Taksit değerlendirmesi uygun çıkar"],
      [8, "9. gün", "Cüzdandaki kodla satın alır"],
    ],
  },
  {
    id: "hasan", name: "Hasan, 58", product: "Kurutma makinesi", color: "#6B7280", phoneOnly: "kopar",
    why: "Tıklamadı, başvurmadı", fix: "Destek: halka testi (kimse tanınmadan)",
    steps: [
      [0, "Önce", "Yıllardır mağazanın müşterisi"],
      [1, "1. gün", "Facebook'ta reklamı görür, tıklamaz"],
      [6, "5. gün", "Bildiği mağazaya gelir"],
      [8, "5. gün", "Satın alır"],
      [9, "1. ay", "Kurulum ve memnuniyet araması"],
    ],
  },
];

/* ---------- Decision matrix (brief s.7) ---------- */

export const MATRIX_ROWS: [label: string, a: string, b: string][] = [
  ["Temel yaklaşım", "Var olan alanlarla (başvuru ID, CRM ID, e-posta, telefon) kaydı ilişkilendirmek", "Başvuruya verilen tekil kodu satış anına taşımak"],
  ["Müşteri davranışı", "Ek aksiyon gerekmez", "Kodu saklamak ve kasada göstermek"],
  ["Operasyonel yük", "Arka planda kurallar ve denetim örneklemi", "Kasada personel doğrulaması"],
  ["Başlıca risk", "Yanlış ya da mükerrer eşleşme", "Kodun paylaşılması ya da kullanılmaması"],
  ["Entegrasyon", "CRM, T-Soft ve Nebim alan eşleşmesi", "Kod üretimi, doğrulama ekranı, Nebim kod alanı"],
];

export const CRITERIA = ["Doğruluk", "Operasyon", "Güvenlik", "Bakım", "Raporlanabilirlik"] as const;
/** Qualitative draft, 1–5. */
export const MATRIX_SCORES = { A: [3, 4, 3, 3, 4], B: [5, 3, 4, 4, 5] };

/* ---------- Scenario sheets (brief s.13 headings) ---------- */

export type Sheet = {
  id: string;
  group: "A" | "B";
  base: boolean;
  name: string;
  gap: string;
  problem: string;
  hypothesis: string;
  flow: string[];
  fields: string[];
  systems: string[];
  cases: [label: string, text: string][];
  ab: string;
  kpi: { name: string; num: string; den: string; src: string; read: string };
  risk: string;
  decision: string;
};

export const SHEETS: Sheet[] = [
  {
    id: "A", group: "A", base: true, name: "Çok alanlı kurallı eşleştirme", gap: "Telefon tek anahtar",
    problem: "Başvuru ile satış yalnızca telefonla bağlanıyor. Eksik ya da farklı numara bağı koparıyor (brif s.3).",
    hypothesis: "Telefonun yanına başvuru ID'si, CRM ID ve doğrulanmış e-posta eklenir ve en az iki alanla kontrol edilirse eşleşme kapsamı artar, yanlış eşleşme artmaz.",
    flow: ["Temas", "T-Soft başvurusu", "CRM kaydı", "Mağazada kayıt sorgusu", "Nebim satışı", "Doğrulama ve rapor"],
    fields: ["başvuru_id", "crm_musteri_id", "telefon (normalize)", "e-posta (normalize)", "ad soyad", "mağaza, tarih"],
    systems: ["T-Soft", "CRM", "Nebim", "Eşleştirme tablosu"],
    cases: [
      ["Başarılı eşleşme", "Kasada başvuru ID'si bulunur, satış başvuruya bağlanır."],
      ["Eşleşmeyen kayıt", "Başvuru var, satış yok: ulaşılamayan ya da almayan olarak raporlanır."],
      ["Mükerrer başvuru", "Aynı kişi üç kez başvurmuş: CRM'de tek kişiye iner, satış ilk geçerli başvuruya bağlanır."],
      ["İade / iptal", "Satış iptal edilirse eşleşme iptal olarak işaretlenir, net satıştan düşer."],
    ],
    ab: "Müşteri deneyimi değişmez. Aynı kayıtlar önce yalnız telefonla, sonra çok alanlı kuralla eşleştirilip karşılaştırılır.",
    kpi: { name: "Başvuru–satış eşleşme oranı", num: "Eşleşen geçerli başvuru", den: "Toplam geçerli başvuru", src: "T-Soft, CRM, Nebim", read: "Oran artarken denetimde doğruluk korunuyorsa kural seti benimsenir." },
    risk: "Aynı isim, ortak telefon, tekrar başvuru: tek benzer alanla otomatik atıf yapılmaz. İki alan şartı ve denetim örneklemi.",
    decision: "Önerimizin arka plan katmanı. Kod kullanılmayan satışları da yakalar.",
  },
  {
    id: "A1", group: "A", base: false, name: "Kanal izleri", gap: "Farklı kanal, farklı numara",
    problem: "WhatsApp, Instagram DM, JivoChat ve çağrı merkezi başvuruları kaynağıyla ve ortak bir ID ile kaydedilmiyor. Aynı kişi her kanalda farklı numarayla görünebiliyor.",
    hypothesis: "Her kanal başvurusu aynı başvuru ID'sine ve kaynak etiketine yazılırsa kanal kaynaklı kopmalar kapanır.",
    flow: ["Reklam linki (kaynak etiketi)", "WhatsApp / JivoChat / çağrı", "CRM başvuru ID", "Mağazada sorgu", "Nebim satışı"],
    fields: ["kaynak, kampanya, kreatif", "tıklama kimliği", "kanal", "başvuru_id", "kanal numarası"],
    systems: ["T-Soft gizli alanları", "WhatsApp Business API", "JivoChat webhook", "Çağrı merkezi kaydı", "CRM", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "WhatsApp hazır mesajındaki kodla başvuru ID'si bulunur."],
      ["Eşleşmeyen kayıt", "Kaynak etiketi boş gelen başvuru veri kalitesi raporuna düşer."],
      ["Mükerrer başvuru", "Aynı kişi formdan ve WhatsApp'tan yazar: tek başvuru ID'sinde birleşir."],
      ["İade / iptal", "İptal edilen satış başvuru kaydında iptal olarak görünür."],
    ],
    ab: "Brifin başvuru akışı testi (T-Soft formu ve WhatsApp) için ön koşul: kaynak etiketlemeyi eşitler.",
    kpi: { name: "Kanal tekilliği", num: "Kaynağı ve başvuru ID'si dolu başvuru", den: "Tüm kanal başvuruları", src: "CRM, WhatsApp, JivoChat", read: "Oran yükseldikçe kanal karşılaştırmaları güvenilir hâle gelir." },
    risk: "WhatsApp ve JivoChat verisi yurt dışında tutulabilir: KVKK aktarım değerlendirmesi gerekir.",
    decision: "Pilotun ilk dalgasında A ile birlikte, API erişimi teyit edilince.",
  },
  {
    id: "A2", group: "A", base: false, name: "Kimlik grafiği", gap: "Başvuran başka, alan başka",
    problem: "Ortak telefon, tekrar başvuru ve hane içi alışveriş kayıtları dağıtıyor. Başvuran ile satın alan farklı kişi olabiliyor (brif s.5).",
    hypothesis: "Kesin bağlarla kurulan kişi kaydı mükerrerliği azaltır. Olası bağlar hane etkisini ölçmeye yarar ama satış atfında kullanılmaz.",
    flow: ["Tüm kimlik alanları", "Kesin bağ: kişi", "Olası bağ: hane", "Denetim", "Ayrı rapor"],
    fields: ["düğüm: telefon, e-posta, başvuru, CRM ID", "bağ türü: kesin / olası", "kişi_id", "hane_id", "kaynak, tarih"],
    systems: ["CRM", "Eşleştirme tabloları", "Nebim müşteri kartı", "Denetim ekranı"],
    cases: [
      ["Başarılı eşleşme", "Başvuru eşin telefonuyla, satış kendi numarasıyla; CRM ID ortak olduğu için kesin bağla aynı kişi."],
      ["Eşleşmeyen kayıt", "Yalnız soyad ve ilçe benzer: atıf yok, hane içgörüsüne yazılır."],
      ["Mükerrer başvuru", "Bir telefon dört kişide görünür: anahtar olmaktan çıkar, denetime düşer."],
      ["İade / iptal", "İptal kişi kaydında tutulur, hane raporundan düşer."],
    ],
    ab: "Aynı kayıtlarda A ile A2 karşılaştırılır; doğruluk denetim örneklemiyle ölçülür.",
    kpi: { name: "Mükerrer kayıt oranı", num: "Tek kişiye inen kayıt", den: "Tüm kayıt", src: "CRM, eşleştirme tabloları", read: "Düşüş veri kalitesini gösterir; satış artışı değildir." },
    risk: "Yanlış hane birleştirme ve profil çıkarma algısı. Olası bağlar yalnızca toplu içgörü için.",
    decision: "Pilotta yalnızca analiz katmanı; satış atfına girmez.",
  },
  {
    id: "B", group: "B", base: true, name: "Form kodu", gap: "Satışa taşınan referans yok",
    problem: "Başvuru ile satış arasında taşınan bir referans yok. Mağazada farklı bilgi verilirse bağ kopuyor.",
    hypothesis: "Başvuruya tekil kod verilip kasada doğrulanırsa eşleşme doğruluğu en yükseğe çıkar.",
    flow: ["T-Soft başvurusu", "Tekil kod", "SMS / WhatsApp ile iletim", "Kasada doğrulama", "Nebim satışı", "İptal akışı"],
    fields: ["kod (6 karakter + kontrol)", "başvuru_id", "geçerlilik süresi", "durum: aktif / kullanıldı / iptal", "personel_id"],
    systems: ["T-Soft", "Kod servisi", "SMS sağlayıcı", "Kasa / personel ekranı", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "Kasada kod geçerli: satış başvuruya bağlanır."],
      ["Eşleşmeyen kayıt", "Kod hiç kullanılmadı: A kuralları satışı yine arar."],
      ["Mükerrer başvuru", "İkinci başvuru yeni kod almaz, ilk kod geçerli kalır."],
      ["İade / iptal", "Satış bağı kaldırılır, kodun durumu iptal olur."],
    ],
    ab: "Kod iletim kanalı testi: SMS ve WhatsApp, aynı başvuru akışında.",
    kpi: { name: "Kod kullanım oranı", num: "Kasada doğrulanan kod", den: "Kodlu başvurudan gelen satış", src: "Kod tablosu, Nebim", read: "Düşükse personel eğitimi ve hatırlatma devreye girer." },
    risk: "Kod paylaşımı ve personelin kodu girmemesi: tek kullanım, süre sınırı, personel yetkisi ve log.",
    decision: "Önerimizin ana ölçüm yolu; pilotta ilk açılacak.",
  },
  {
    id: "B1", group: "B", base: false, name: "Instagram DM kodu", gap: "Instagram'da konuşur, form doldurmaz",
    problem: "Reklama yorum yapan ya da DM atan kişi form doldurmuyor; başvuru olarak kaydedilmiyor (brif s.3: Instagram DM bir temas kanalı).",
    hypothesis: "Yoruma otomatik DM ile verilen kişisel kod Instagram başvurusunu ölçülebilir kılar ve nitelikli başvuru oranını artırır.",
    flow: ["Reklamda “TAKSİT yaz”", "Yorum", "Otomatik DM: kod + ön başvuru linki", "Kasada doğrulama", "Nebim satışı"],
    fields: ["kod (D öneki)", "Instagram yorum ID", "ön başvuru ID", "durum", "personel_id"],
    systems: ["Instagram API (yorum ve mesaj izni)", "Kod servisi", "T-Soft ön başvuru sayfası", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "DM kodu kasada okunur, satış DM başvurusuna bağlanır."],
      ["Eşleşmeyen kayıt", "DM istekler klasöründe kaldı: yorum sayısı ayrı raporlanır."],
      ["Mükerrer başvuru", "Aynı kişi iki kez yorum yapar: aynı kod yeniden gönderilir."],
      ["İade / iptal", "İptalde kod iptal olur."],
    ],
    ab: "Brifin mesaj testiyle aynı yapı: aynı kreatif, çağrısız ve “TAKSİT yaz” çağrılı.",
    kpi: { name: "DM'den nitelikli başvuru", num: "Ön başvuruyu tamamlayan DM", den: "Kod gönderilen yorum", src: "Instagram API, T-Soft", read: "Yorum çok, başvuru azsa DM metni ve link akışı iyileştirilir." },
    risk: "Meta izinleri, DM verisinin saklanması. Kod tekil ve tek kullanımlık; başkasına devri tek sefer ve kayıtlı.",
    decision: "Pilotun ikinci dalgası; Instagram API izni teyit edilince.",
  },
  {
    id: "B2", group: "B", base: false, name: "Formsuz ön başvuru kodu", gap: "Sayfaya gelir, form doldurmaz",
    problem: "Sayfaya gelip form doldurmayan kişi mağazaya gelse bile reklamla bağı kurulamıyor (e-postadaki istek).",
    hypothesis: "Form istemeden verilen ön başvuru kodu form doldurmayanların mağaza satışını ölçülebilir kılar, nitelikli başvuru sayısını belirgin düşürmez.",
    flow: ["Sayfa", "Tek dokunuşla ön başvuru kodu", "Cüzdan kartı / raf QR'ı", "Kasada doğrulama", "Nebim satışı"],
    fields: ["kod (S / Q öneki)", "ön başvuru ID", "kaynak, kreatif", "durum", "personel_id"],
    systems: ["T-Soft sayfa bileşeni", "Kod servisi", "Apple / Google Wallet", "Mağaza QR'ı", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "Cüzdandaki kod kasada okunur: satış sayfa ziyaretine bağlanır."],
      ["Eşleşmeyen kayıt", "Kod alınmış, mağazaya gelinmemiş: ilgi olarak raporlanır."],
      ["Mükerrer başvuru", "Aynı cihaz ikinci kez kod ister: aynı kod gösterilir."],
      ["İade / iptal", "İptalde kod iptal olur."],
    ],
    ab: "Brifin başvuru akışı testi: form → kod ile kod hemen, form isteğe bağlı.",
    kpi: { name: "Sayfadan doğrulanan satış", num: "Kasada okunan sayfa kodu", den: "Sayfa görüntülemesi", src: "T-Soft, kod tablosu, Nebim", read: "Form sayısı koruyucu metrik: belirgin düşerse durdurulur." },
    risk: "Form sayısının düşmesi; kodun ekran görüntüsüyle paylaşılması (tek kullanım).",
    decision: "Pilotun ikinci dalgası; form etkisi A/B ile izlenerek.",
  },
];

/** Karar önerisi (brief s.13): alternative plan if the scenario fails its gate. */
export const ALT_PLAN: Record<string, string> = {
  A: "Kural seti yanlış eşleşme üretirse yalnız başvuru ID ve CRM ID ile (tek kesin alan) devam edilir.",
  A1: "API erişimi yoksa kanal başına ayrı reklam linki ve hazır mesaj koduyla kaynak etiketi taşınır.",
  A2: "Hane bağları güvenilir değilse yalnız kesin bağlarla kişi tekilleştirme yapılır.",
  B: "Kod kullanımı düşük kalırsa A kuralları ana yol olur; kod yalnız WhatsApp hatırlatmasıyla sürer.",
  B1: "Instagram API izni yoksa reklamda sabit kampanya kodu, mağazada kayıt sorusuyla desteklenir.",
  B2: "Form sayısı belirgin düşerse kod yalnız formu tamamlamayanlara çıkış anında gösterilir.",
};

/* ---------- A rules (brief s.5) and B code lifecycle (brief s.6) ---------- */

export const RULES: [order: string, keys: string, level: "Kesin" | "Olası", action: string][] = [
  ["1", "Başvuru ID ya da kod", "Kesin", "Otomatik eşleşir"],
  ["2", "CRM müşteri ID", "Kesin", "Otomatik eşleşir"],
  ["3", "Telefon + ad soyad", "Kesin", "Otomatik eşleşir (iki alan)"],
  ["4", "E-posta + ad soyad", "Kesin", "Otomatik eşleşir (iki alan)"],
  ["5", "Tek alan benzerliği", "Olası", "Atıf yok, denetime düşer"],
];

export const EXCEPTIONS = [
  "Üç kişiden fazlasında görünen telefon anahtar sayılmaz",
  "Tekrar başvuruda satış ilk geçerli başvuruya bağlanır",
  "Başvurudan önceki satış eşleşmez",
  "Ürün penceresi dışındaki satış ayrı raporlanır",
];

export const CODE_STEPS: [title: string, text: string][] = [
  ["Üret", "Tekil, tahmin edilmesi zor: 6 karakter + kontrol karakteri"],
  ["İlet", "SMS ya da WhatsApp ile güvenli iletim"],
  ["Hatırlat", "Cüzdan kartı, mağaza yakınında hatırlatma"],
  ["Doğrula", "Kasada: geçerli / süresi doldu / kullanıldı"],
  ["Bağla", "Kod ↔ Nebim satış ID"],
  ["İptal", "İade ya da iptalde bağ kaldırılır"],
];

export const CODE_CONTROLS = ["Tekil ve tahmin edilmesi zor", "Süre ve kullanım limiti", "Tekrar kullanım ve paylaşım kontrolü", "Personel yetkilendirmesi ve log"];

export const CODE_QA: [q: string, a: string][] = [
  ["Kod unutulursa?", "Personel ad ve telefonla başvuruyu bulur, kod SMS ile yeniden gönderilir."],
  ["İptal / iade?", "Satış bağı kaldırılır, kod iptal olur; net satıştan düşer."],
  ["Bir başvuruya birden çok satış?", "Kod tek satışa bağlanır; ikinci satış personel onayıyla ve ayrı işaretle."],
  ["Personel elle girebilir mi?", "Evet; kontrol karakteri yazım hatasını yakalar, her giriş personel ID'siyle loglanır."],
];

/* ---------- Demographics (brief s.8–10, s.17). Direction only, no figures. ---------- */

export const DEMO_ROWS: [label: string, meta: string, store: string][] = [
  ["Öne çıkan yaş", "25–34", "45–54"],
  ["Cinsiyet ağırlığı", "Erkek", "Kadın"],
  ["Ölçüm birimi", "Sayfa görüntülemesi (kişi değil)", "Müşteri kaydı (eksik alanlar var)"],
  ["Dönem", "2026 başından bugüne", "Son 12 ay"],
];

export const DEMO_HYPOTHESES: [id: string, name: string, test: string][] = [
  ["H1", "Hane: reklamı gören ile satın alan farklı kişi", "Kod devri, kasada “reklamı kim gördü?” sorusu"],
  ["H2", "Meta dağıtımı bir cinsiyete kayıyor", "Hedefleme ile teslimat kırılımını karşılaştırmak"],
  ["H3", "Ölçüm birimi farkı", "Görüntüleme yerine tekil erişimle bakmak"],
  ["H4", "CRM'de eksik kayıtlar yanlı", "Cinsiyeti bilinmeyen kayıtların profiline bakmak"],
  ["H5", "Dönem ve ürün farkı", "Aynı dönem ve kategoriyle karşılaştırmak"],
];

export const DEMO_TO_TESTS: [observation: string, test: string][] = [
  ["Yaş farkı", "Mesaj testi: kampanya avantajı ile fayda, güven, ödeme kolaylığı"],
  ["Cinsiyet farkı", "Kreatif testi: ürün seçimi, görsel kadraj, sunum dili, CTA"],
  ["Hane hipotezi", "Kod devri ve hane raporu (A2), satış atfına girmeden"],
];

export const DEMO_WARNINGS = [
  "Görüntüleme kişiyi ya da satın alma niyetini temsil etmez",
  "Farklı dönem ve ölçüm biriminden nedensellik çıkarılamaz",
  "Yaş ve cinsiyet tek başına hedefleme kuralı değildir",
];

/* ---------- Tests (brief s.11–12 template) ---------- */

export type TestCard = {
  id: string;
  tab: string;
  goal: "Optimizasyon" | "Ölçüm";
  a: string;
  b: string;
  hypothesis: string;
  fixed: string;
  kpi1: string;
  kpi2: string;
  source: string;
  stop: string;
  read: string;
  note?: string;
};

export const TEST_CARDS: TestCard[] = [
  {
    id: "kreatif", tab: "Kreatif format", goal: "Optimizasyon",
    a: "Ürün / fiyat: net ürün fotoğrafı, kampanya mesajı, tek güçlü CTA",
    b: "Fayda / deneyim: gerçek kullanımı anlatan kısa video, aynı teklif ve CTA",
    hypothesis: "B daha nitelikli başvuru oluşturur; A daha hızlı ilgi yaratır.",
    fixed: "Ürün, fiyat / teklif, yayın dönemi, yerleşim, hedef kitle, yönlendirme kanalı",
    kpi1: "Nitelikli başvuru oranı = nitelikli başvuru ÷ başvuru",
    kpi2: "Bağlantı tıklaması, form tamamlama, eşleşen satış",
    source: "Meta / Google raporu, T-Soft, CRM, Nebim",
    stop: "Önceden belirlenen örneklem ve süre dolunca; erken kazanan seçilmez",
    read: "Kazanan tıklamaya göre değil, nitelikli başvuruya göre seçilir. Eşleşen satış kapsamı ayrıca raporlanır.",
    note: "Ürün: istek dışı alınan, taksitli, orta-üst fiyatlı tek bir ürün; Nebim kategori verisiyle seçilecek.",
  },
  {
    id: "mesaj", tab: "Mesaj çerçevesi", goal: "Optimizasyon",
    a: "Kampanya avantajı: taksit, fiyat",
    b: "Ürün ihtiyacı ve kullanım değeri: fayda, güven, ödeme kolaylığı",
    hypothesis: "Mesaj çerçevesi yaş gruplarında farklı sonuç verir (demografi gözlem 01).",
    fixed: "Kreatif, ürün, teklif, dönem, yerleşim, kitle",
    kpi1: "Form tamamlama oranı",
    kpi2: "Nitelikli başvuru, eşleşen satış",
    source: "T-Soft, CRM, Nebim",
    stop: "Örneklem dolunca",
    read: "Sonuç yaş gruplarına göre kırılır; tek bir kazanan zorlanmaz.",
  },
  {
    id: "kitle", tab: "Kitle yaklaşımı", goal: "Optimizasyon",
    a: "Geniş uygun kitle",
    b: "Veriyle gerekçeli segment: mağaza müşterisine benzer kitle",
    hypothesis: "Mağaza müşterisi profiline yakın kitle daha nitelikli başvuru getirir.",
    fixed: "Kreatif, mesaj, ürün, teklif, dönem",
    kpi1: "Nitelikli başvuru oranı",
    kpi2: "Form tamamlama, eşleşen satış",
    source: "Meta raporu, T-Soft, CRM",
    stop: "Örneklem dolunca",
    read: "Segment daha nitelikli başvuru getiriyorsa kalıcı olur.",
    note: "Taksitli ürün reklamları Meta'da özel reklam kategorisine girebilir; yaş ve cinsiyet hedeflemesi kısıtlanır. Segment benzer kitle ve kreatifle kurulur.",
  },
  {
    id: "akis", tab: "Başvuru akışı", goal: "Optimizasyon",
    a: "T-Soft formu",
    b: "WhatsApp görüşmesi",
    hypothesis: "WhatsApp daha çok geçerli başvuru getirir, eşleşmeyi bozmaz.",
    fixed: "Kreatif, mesaj, kitle, ürün, dönem",
    kpi1: "Geçerli başvuru oranı",
    kpi2: "İletişim oranı, eşleşen satış",
    source: "T-Soft, WhatsApp Business API, CRM",
    stop: "Örneklem dolunca",
    read: "Geçerli başvuru ve eşleşme birlikte değerlendirilir.",
    note: "Brif s.12: kaynak etiketleme ve veri kayıt standardı eşitlenmeden başlatılmaz. A1 bunu sağlar.",
  },
  {
    id: "olcum", tab: "Ölçüm yöntemi", goal: "Ölçüm",
    a: "Yalnız telefonla eşleştirme",
    b: "Çok alanlı kural (A) + kanal izleri (A1)",
    hypothesis: "B, eşleşme kapsamını artırır ve doğruluğu düşürmez.",
    fixed: "Aynı kayıtlar ve dönem (müşteri deneyimi değişmez)",
    kpi1: "Başvuru–satış eşleşme oranı",
    kpi2: "Denetim örnekleminde doğruluk",
    source: "T-Soft, CRM, Nebim, denetim",
    stop: "Denetim örneklemi tamamlanınca",
    read: "Kapsam artıp doğruluk korunuyorsa kural seti benimsenir. Eşleşme artışı satış artışı değildir.",
  },
];

/* ---------- KPI chain (brief s.4) ---------- */

export const KPIS: { stage: string; metric: string; formula: string; src: string; meaning: string }[] = [
  { stage: "Dijital temas", metric: "Gösterim, tıklama, sayfa görüntüleme", formula: "Platform sayımı", src: "Meta, Google, T-Soft", meaning: "İlgi; satış değildir" },
  { stage: "Başvuru", metric: "Geçerli ve nitelikli başvuru oranı", formula: "geçerli ÷ toplam başvuru", src: "T-Soft, CRM", meaning: "İletişim kurulabilir talep" },
  { stage: "İletişim", metric: "Ulaşılan başvuru oranı", formula: "ulaşılan ÷ geçerli başvuru", src: "CRM, çağrı merkezi", meaning: "Temas kalitesi" },
  { stage: "Eşleşme", metric: "Başvuru–satış eşleşme oranı", formula: "eşleşen ÷ geçerli başvuru", src: "CRM, Nebim", meaning: "Atfedilebilir satışın kapsamı" },
  { stage: "Satış", metric: "Eşleşen satış adedi, sepet değeri", formula: "net, iptal düşülmüş", src: "Nebim", meaning: "İlişkilendirilen ticari çıktı" },
  { stage: "Veri kalitesi", metric: "Eksik alan, mükerrer, yanlış eşleşme", formula: "denetim örneklemi", src: "CRM, denetim", meaning: "Raporun güvenilirliği" },
];

/* ---------- Risk / KVKK (brief s.13) ---------- */

export const RISKS: { name: string; p: 0 | 1 | 2; i: 0 | 1 | 2; avoid?: boolean }[] = [
  { name: "Beğenenleri toplu çekmek", p: 2, i: 2, avoid: true },
  { name: "Kamerayla yüz / yaş tahmini", p: 2, i: 2, avoid: true },
  { name: "Yanlış eşleşme (A)", p: 1, i: 2 },
  { name: "Yurt dışına veri aktarımı", p: 1, i: 2 },
  { name: "Aydınlatma / açık rıza eksikliği", p: 1, i: 2 },
  { name: "Mükerrer kayıt", p: 2, i: 1 },
  { name: "Personelin kodu girmemesi", p: 2, i: 1 },
  { name: "Kod paylaşımı / suistimal", p: 1, i: 1 },
  { name: "Form sayısının düşmesi (B2)", p: 1, i: 1 },
  { name: "Yetkisiz ekran erişimi", p: 0, i: 2 },
  { name: "DM istekler klasörü (B1)", p: 2, i: 0 },
];

export const KVKK_CONTROLS = ["En az veri", "Hash'li aktarım", "Saklama süresi", "Yetki ve log", "Aydınlatma metni ve açık rıza", "Pilottan önce hukuk onayı"];

/* ---------- Pilot gates (brief s.15) ---------- */

export const GATES: { n: number; name: string; what: string; who: string; gate: string; now?: boolean }[] = [
  { n: 1, name: "Tasarım", what: "Alan sözlüğü, akış, riskler, örnek vakalar; 10 müşteri görüşmesi ve test ürünü", who: "Innovation Lab, Pazarlama", gate: "Senaryo ve tercih onayı", now: true },
  { n: 2, name: "Teknik teyit", what: "T-Soft / Nebim alanları, API, yetki, kasa ekranı", who: "BT, T-Soft, Nebim", gate: "Başvuru ID ve kod alanı okunabiliyor" },
  { n: 3, name: "Pilot", what: "Sınırlı mağaza ve kanal: B form kodu + A kuralları, kreatif A/B", who: "Pazarlama, mağaza operasyonu", gate: "Kayıt kalitesi ve istisnalar izleniyor" },
  { n: 4, name: "Değerlendirme", what: "Eşleşme doğruluğu, personel yükü, veri güvenliği, nitelikli başvuru", who: "Lab, Pazarlama, Hukuk / KVKK", gate: "Başarı eşiği ekiple belirlenir" },
  { n: 5, name: "Karar", what: "Ölçekle, revize et ya da alternatif senaryoya geç", who: "Yönetim", gate: "B1, B2, A2 için ikinci dalga kararı" },
];

/* ---------- Verification list (brief s.14) and questions ---------- */

export const VERIFY: [item: string, status: "Mevcut" | "İstenecek" | "Teyit gerekli"][] = [
  ["Meta yaş / cinsiyet kırılımı", "Mevcut"],
  ["Mağaza yaş / cinsiyet (CRM)", "Mevcut"],
  ["Mağaza / il bazlı demografi", "İstenecek"],
  ["Ürün kategorisi ve sepet kırılımı", "İstenecek"],
  ["Başvuru → satış eşleşme oranı", "Teyit gerekli"],
  ["T-Soft / Nebim API, alanlar, kasa ekranı", "Teyit gerekli"],
  ["KVKK ve iletişim izinleri", "Teyit gerekli"],
];

export const QUESTIONS = [
  "Başvuru–satış eşleşmesi bugün nasıl yapılıyor; eşleşen ve eşleşmeyen kayıtların anonim dökümü paylaşılabilir mi?",
  "T-Soft formuna gizli alan (kaynak, kreatif) ve Nebim'e kod alanı eklenebilir mi; kasa ekranı nasıl?",
  "WhatsApp, Instagram DM ve JivoChat başvuruları bugün CRM'e nasıl düşüyor?",
  "“Nitelikli başvuru”yu nasıl tanımlıyorsunuz?",
  "Önümüzdeki 3–4 ayın kampanya takvimi nedir; test için istek dışı alınan, taksitli hangi ürün uygun?",
  "KVKK değerlendirmesini kim yapacak; 10 müşteri görüşmesi için müşteriye sizin üzerinizden ulaşabilir miyiz?",
];
