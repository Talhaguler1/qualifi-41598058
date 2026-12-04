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
    why: "Formdaki ve kasadaki telefon aynı", fix: "A1 ya da A2 yeterli",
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
    why: "Formda, WhatsApp'ta ve kasada farklı numaralar", fix: "A1 mağaza sorgusu · A2 kural seti (e-posta + ad)",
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
    why: "Başvuran Burak, satın alan Elif", fix: "B kodu: Elif, Burak'ın koduyla satın alır",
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
    why: "Başvuru Instagram'da, telefon yok", fix: "2. dalga: Instagram DM kodu",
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
    why: "Hiç başvuru yok", fix: "2. dalga: formsuz sayfa kodu",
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

/** One head-to-head test per brief scenario: a control plus two variants of the same scenario. */
export type AbDesign = {
  kind: string;
  control: string;
  arms: [id: string, text: string][];
  unit: string;
  truth: string;
  primary: string;
  guard: string;
  volume: string;
  why: string;
};

export type Scenario = { id: "A" | "B"; name: string; brief: string; test: AbDesign };

export const SCENARIOS: Scenario[] = [
  {
    id: "A", name: "Telefon dışında eşleştirme",
    brief: "Alternatif anahtarların güvenilirliği ve uygulanabilirliği (brif s.5)",
    test: {
      kind: "Mağaza çiftleri + aynı satışlarda karşılaştırma",
      control: "Bugünkü yöntem: yalnız telefonla eşleştirme",
      arms: [
        ["A1", "Mağazada kayıt sorgulama: personel başvuruyu bulur, başvuru ID satışa yazılır"],
        ["A2", "Arka plan kural seti: en az iki alan (CRM ID, e-posta, ad soyad) otomatik eşleşir, personel adımı yok"],
      ],
      unit: "Mağaza. Benzer mağazalar çiftlenir, her çiftten biri rastgele A1'e girer. A2 ve telefon yöntemi tüm satışlara geriye dönük uygulanır; A1 mağazalarındaki aynı satışlar üç yöntemle yan yana görülür.",
      truth: "Denetim örneklemi: rastgele 200 satış, CRM ve kasa fişiyle elle doğrulanır",
      primary: "Kapsam: doğrulanmış gerçek bağların kaçını buluyor",
      guard: "Doğruluk (yanlış eşleşme); A1 için kasa süresi ve personel yükü",
      volume: "En az 3 mağaza çifti, 4 hafta. 200 kayıtlık denetim, oranı en fazla 7 puan hata payıyla ölçer. Süre haftalık başvuru hacmi gelince netleşir.",
      why: "Brif güvenilirlik ve uygulanabilirlik istiyor. A1 daha kesin ama mağazaya iş yükler; A2 iş yüklemez ama yanlış eşleşme riski taşır. Test bu takası sayıyla gösterir.",
    },
  },
  {
    id: "B", name: "Form başvurusuna kişisel kod",
    brief: "Tekil başvuruyla ilişkilendirilebilen kontrollü referans (brif s.6)",
    test: {
      kind: "Başvuru düzeyinde rastgele A/B",
      control: "Kodsuz başvuru (%20): bugünkü akış, A kurallarıyla eşleşir",
      arms: [
        ["B1", "SMS ile kod (%40): kasada personel kodu elle girer, kontrol karakteri yazım hatasını yakalar"],
        ["B2", "WhatsApp + cüzdan kartı (%40): kasada QR taranır, mağaza yakınında hatırlatma"],
      ],
      unit: "Başvuru. Her geçerli T-Soft başvurusu rastgele bir kola atanır. Müşteri ve mağaza, kolun yalnız iletim biçimini görür.",
      truth: "Kasada okunan kod kesin bağdır. Kodsuz satışlar A kurallarıyla bağlanır, denetim örneklemiyle doğrulanır.",
      primary: "Doğrulanmış eşleşme oranı: kodla ya da kuralla satışa bağlanan başvuru ÷ koldaki geçerli başvuru. İkincil: kasada kod okunma oranı",
      guard: "Satışa dönüş oranı kollar arasında farklılaşmamalı (kod satışı bozmamalı); kasa süresi; kod paylaşımı ve hatalı giriş",
      volume: "Her kolda yeterli satış birikene kadar sürer. Haftalık başvuru ve satış sayısı gelince gereken süre hesaplanır.",
      why: "Kod her iki varyantta da var, bu yüzden başvuru düzeyinde rastgele bölme mümkün ve sonuç her kolda aynı biçimde ölçülür. Kodsuz kol, kodun ne kadar ek kapsam getirdiğini gösterir.",
    },
  },
];

export type Sheet = {
  id: string;
  group: "A" | "B";
  name: string;
  gap: string;
  problem: string;
  hypothesis: string;
  flow: string[];
  fields: string[];
  systems: string[];
  cases: [label: string, text: string][];
  kpi: { name: string; num: string; den: string; src: string; read: string };
  risk: string;
  decision: string;
};

export const SHEETS: Sheet[] = [
  {
    id: "A1", group: "A", name: "Mağazada kayıt sorgulama", gap: "Kesin anahtar, personel adımıyla",
    problem: "Başvuru ile satış yalnız telefonla bağlanıyor; kasada farklı numara verilince bağ kopuyor (brif s.3).",
    hypothesis: "Personel satıştan önce müşterinin başvurusunu ad ve telefonla sorgular, başvuru ID'yi satışa yazarsa bağ kesinleşir; ek iş yükü kabul edilebilir düzeyde kalır.",
    flow: ["Temas", "T-Soft başvurusu", "CRM kaydı", "Kasada başvuru sorgusu", "Başvuru ID → Nebim satışı", "Doğrulama ve rapor"],
    fields: ["başvuru_id", "crm_musteri_id", "telefon (normalize)", "ad soyad", "personel_id", "sorgu zamanı"],
    systems: ["T-Soft", "CRM", "Kasa sorgu ekranı", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "Müşteri farklı numara verir; personel adıyla başvuruyu bulur, başvuru ID satışa yazılır."],
      ["Eşleşmeyen kayıt", "Sorguda başvuru çıkmaz: satış “başvurusuz” işaretlenir, A2 yine arar."],
      ["Mükerrer başvuru", "Sorguda üç başvuru çıkar: personel ilk geçerli olanı seçer, diğerleri bağlanmaz."],
      ["İade / iptal", "İptalde başvuru ID bağı kaldırılır, net satıştan düşer."],
    ],
    kpi: { name: "Sorgu ile bağlanan satış payı", num: "Başvuru ID yazılan satış", den: "Test mağazasındaki başvurulu müşteri satışı (denetimle)", src: "Kasa logu, Nebim, denetim", read: "Pay yüksek ve kasa süresi kabul edilebilirse A1 kazanır." },
    risk: "Personelin sorguyu atlaması, yanlış kişiyi seçmesi; kasa ekranında kişisel veri görünürlüğü. Yetki, log, en az veri gösterimi.",
    decision: "Test mağazalarında A2 ile yan yana çalışır. Kazanırsa kalıcı kasa adımı olur.",
  },
  {
    id: "A2", group: "A", name: "Arka plan kural seti", gap: "Personel yok, iki alan şartı",
    problem: "Kasada farklı numara verilince bağ kopuyor; mağazaya ek iş yüklemeden yakalamak gerekiyor.",
    hypothesis: "Başvuru ve satış kayıtları en az iki alanla (CRM ID, e-posta, ad soyad, normalize telefon) arka planda eşleştirilirse kapsam artar, yanlış eşleşme telefon yönteminin üstüne çıkmaz.",
    flow: ["T-Soft başvurusu", "CRM kaydı", "Nebim satışı", "Gece eşleştirme işi", "Denetim örneklemi", "Rapor"],
    fields: ["başvuru_id", "crm_musteri_id", "telefon (normalize)", "e-posta (normalize)", "ad soyad", "mağaza, tarih"],
    systems: ["T-Soft", "CRM", "Nebim", "Eşleştirme tablosu", "Denetim ekranı"],
    cases: [
      ["Başarılı eşleşme", "Numara farklı ama CRM ID ortak: kural 2 ile otomatik bağlanır."],
      ["Eşleşmeyen kayıt", "Yalnız soyad benzer: atıf yok, denetime düşer."],
      ["Mükerrer başvuru", "Aynı kişi üç kez başvurmuş: CRM'de tek kişiye iner, satış ilk geçerli başvuruya bağlanır."],
      ["İade / iptal", "İptal edilen satışın eşleşmesi iptal işaretlenir, net satıştan düşer."],
    ],
    kpi: { name: "Başvuru–satış eşleşme oranı", num: "Eşleşen geçerli başvuru", den: "Toplam geçerli başvuru", src: "T-Soft, CRM, Nebim", read: "Oran artarken denetimde doğruluk korunuyorsa kural seti benimsenir." },
    risk: "Aynı isim, ortak telefon, hane içi alışveriş: tek benzer alanla atıf yapılmaz. İki alan şartı ve denetim örneklemi.",
    decision: "Tüm mağazalarda geriye dönük çalışır. A1 kaybederse tek başına, kazanırsa A1'in kaçırdıklarını yakalayan katman olur.",
  },
  {
    id: "B1", group: "B", name: "SMS kodu, elle giriş", gap: "En basit iletim",
    problem: "Başvuru ile satış arasında taşınan bir referans yok; mağazada farklı bilgi verilirse bağ kopuyor.",
    hypothesis: "Başvurudan sonra SMS ile giden tekil kod kasada elle girildiğinde eşleşme kesinleşir; ek sistem gerektirmediği için hızlı kurulur.",
    flow: ["T-Soft başvurusu", "Tekil kod", "SMS", "Kasada elle giriş", "Nebim satışı", "İptal akışı"],
    fields: ["kod (6 karakter + kontrol)", "başvuru_id", "geçerlilik süresi", "durum: aktif / kullanıldı / iptal", "personel_id"],
    systems: ["T-Soft", "Kod servisi", "SMS sağlayıcı", "Kasa ekranı", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "Müşteri SMS'i gösterir, personel kodu girer: satış başvuruya bağlanır."],
      ["Eşleşmeyen kayıt", "SMS silinmiş: personel adla bulur, kod yeniden gönderilir; bulunamazsa A2 arar."],
      ["Mükerrer başvuru", "İkinci başvuru yeni kod almaz, ilk kod geçerli kalır."],
      ["İade / iptal", "Satış bağı kaldırılır, kodun durumu iptal olur."],
    ],
    kpi: { name: "Kod okunma oranı", num: "Kasada girilen geçerli kod", den: "Koldan gelen eşleşmiş satış", src: "Kod tablosu, Nebim", read: "Düşükse hatırlatma ya da personel eğitimi gerekir." },
    risk: "Kodun yanlış girilmesi (kontrol karakteri yakalar), kod paylaşımı (tek kullanım, süre), SMS iletim maliyeti.",
    decision: "B2'ye karşı başvuru düzeyinde test edilir. Kazanan kalıcı iletim biçimi olur.",
  },
  {
    id: "B2", group: "B", name: "WhatsApp + cüzdan QR", gap: "Hatırlatmalı, taranan kod",
    problem: "SMS kodu unutulabiliyor; personelin elle girmesi zaman alıyor ve atlanabiliyor.",
    hypothesis: "Kod WhatsApp ile gider, telefon cüzdanına kart olarak eklenir ve kasada QR taranırsa okunma oranı SMS'ten yüksek, kasa süresi kısa olur.",
    flow: ["T-Soft başvurusu", "Tekil kod", "WhatsApp + cüzdan kartı", "Mağaza yakınında hatırlatma", "Kasada QR tarama", "Nebim satışı"],
    fields: ["kod (QR + 6 karakter)", "başvuru_id", "WhatsApp mesaj ID", "durum", "personel_id"],
    systems: ["T-Soft", "Kod servisi", "WhatsApp Business API", "Apple / Google Wallet", "Kasa tarayıcısı", "Nebim"],
    cases: [
      ["Başarılı eşleşme", "Cüzdandaki QR taranır, satış başvuruya bağlanır."],
      ["Eşleşmeyen kayıt", "WhatsApp mesajı okunmamış: SMS yedeği gider, satış A2'ye kalır."],
      ["Mükerrer başvuru", "Aynı kişi ikinci kez başvurur: cüzdan kartı güncellenir, kod aynı kalır."],
      ["İade / iptal", "İptalde kod iptal olur, cüzdan kartı pasifleşir."],
    ],
    kpi: { name: "Kod okunma oranı", num: "Kasada taranan geçerli kod", den: "Koldan gelen eşleşmiş satış", src: "Kod tablosu, Nebim", read: "B1'den yüksekse ve kasa süresi kısaysa B2 kazanır." },
    risk: "WhatsApp verisi yurt dışında tutulabilir (KVKK aktarım değerlendirmesi); ekran görüntüsüyle paylaşım (tek kullanım); kasada tarayıcı ihtiyacı.",
    decision: "B1'e karşı başvuru düzeyinde test edilir. Kasada tarayıcı yoksa test B1 ile sınırlı başlar.",
  },
];

/** Form doldurmayanlar (e-posta isteği): the same code infrastructure, opened in a second wave. */
export const EXTENSION = {
  title: "2. dalga · form doldurmayanlar",
  text: "B'nin kod altyapısı Instagram DM'e (yoruma otomatik kod) ve sayfaya (formsuz ön başvuru kodu) açılır. Kontrol kolunda kod olmadığı için bu genişleme bölge bazlı test edilir: sonuç koddan bağımsız Nebim satışıyla ölçülür.",
};

/** Karar önerisi (brief s.13): alternative plan if the variant fails its gate. */
export const ALT_PLAN: Record<string, string> = {
  A1: "Personel yükü kabul edilemezse sorgu yalnız kampanya ürünlerinde yapılır; geri kalanı A2'ye bırakılır.",
  A2: "Kural seti yanlış eşleşme üretirse yalnız kesin alanlarla (başvuru ID, CRM ID) devam edilir.",
  B1: "Kod okunma oranı düşük kalırsa B2'ye geçilir ya da A kuralları ana yol olur.",
  B2: "WhatsApp API ya da tarayıcı yoksa B1 ile devam edilir; cüzdan kartı SMS linkiyle verilir.",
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
  ["H6", "Başvuruyu gelir uygunluğu için eş yapıyor", "Taksit başvurusunda başvuru sahibi ile kasadaki alıcıyı karşılaştırmak"],
];

export const DEMO_TO_TESTS: [observation: string, test: string][] = [
  ["Yaş farkı", "Mesaj testi: kampanya avantajı ile fayda, güven, ödeme kolaylığı"],
  ["Cinsiyet farkı", "Kreatif testi: ürün seçimi, görsel kadraj, sunum dili, CTA"],
  ["Hane hipotezi", "Kod devri (B) ve kasada “reklamı evden kim gördü?” sorusu"],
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
    note: "Brif s.12: kaynak etiketleme ve veri kayıt standardı eşitlenmeden başlatılmaz. Önce tüm kanallarda kaynak referansı toplanır.",
  },
  {
    id: "olcum", tab: "Ölçüm yöntemi", goal: "Ölçüm",
    a: "Yalnız telefonla eşleştirme",
    b: "A1 mağaza sorgusu / A2 kural seti (Senaryo A testi)",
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
  { name: "Yanlış eşleşme (A2)", p: 1, i: 2 },
  { name: "Yurt dışına veri aktarımı", p: 1, i: 2 },
  { name: "Aydınlatma / açık rıza eksikliği", p: 1, i: 2 },
  { name: "Mükerrer kayıt", p: 2, i: 1 },
  { name: "Personelin sorguyu / kodu atlaması", p: 2, i: 1 },
  { name: "Kod paylaşımı / suistimal", p: 1, i: 1 },
  { name: "Form sayısının düşmesi (2. dalga)", p: 1, i: 1 },
  { name: "Yetkisiz ekran erişimi", p: 0, i: 2 },
  { name: "DM istekler klasörü (2. dalga)", p: 2, i: 0 },
];

export const KVKK_CONTROLS = ["En az veri", "Hash'li aktarım", "Saklama süresi", "Yetki ve log", "Aydınlatma metni ve açık rıza", "Pilottan önce hukuk onayı"];

/* ---------- Pilot gates (brief s.15) ---------- */

export const GATES: { n: number; name: string; what: string; who: string; gate: string; now?: boolean }[] = [
  { n: 1, name: "Tasarım", what: "Alan sözlüğü, akış, riskler, örnek vakalar; 10 müşteri görüşmesi ve test ürünü", who: "Innovation Lab, Pazarlama", gate: "Senaryo ve tercih onayı", now: true },
  { n: 2, name: "Teknik teyit", what: "T-Soft / Nebim alanları, API, yetki, kasa ekranı", who: "BT, T-Soft, Nebim", gate: "Başvuru ID ve kod alanı okunabiliyor" },
  { n: 3, name: "Pilot", what: "Sınırlı mağaza: A1/A2 ve B1/B2 testleri, kreatif A/B", who: "Pazarlama, mağaza operasyonu", gate: "Kayıt kalitesi ve istisnalar izleniyor" },
  { n: 4, name: "Değerlendirme", what: "A ve B testlerinde kazanan; eşleşme doğruluğu, personel yükü, veri güvenliği", who: "Lab, Pazarlama, Hukuk / KVKK", gate: "Başarı eşiği ekiple belirlenir" },
  { n: 5, name: "Karar", what: "Ölçekle, revize et ya da alternatif senaryoya geç", who: "Yönetim", gate: "Kazanan varyantlar ve 2. dalga kararı" },
];

/* ---------- Verification list (brief s.14) and questions ---------- */

export const VERIFY: [item: string, status: "Mevcut" | "İstenecek" | "Teyit gerekli"][] = [
  ["Meta yaş / cinsiyet kırılımı", "Mevcut"],
  ["Mağaza yaş / cinsiyet (CRM)", "Mevcut"],
  ["Mağaza / il bazlı demografi", "İstenecek"],
  ["Ürün kategorisi ve sepet kırılımı", "İstenecek"],
  ["Başvuru → satış eşleşme oranı", "Teyit gerekli"],
  ["Haftalık başvuru ve kategori satış hacmi (test süresi için)", "İstenecek"],
  ["T-Soft / Nebim API, alanlar, kasa ekranı", "Teyit gerekli"],
  ["KVKK ve iletişim izinleri", "Teyit gerekli"],
];

export const QUESTIONS = [
  "Başvuru–satış eşleşmesi bugün nasıl yapılıyor; eşleşen ve eşleşmeyen kayıtların anonim dökümü paylaşılabilir mi?",
  "T-Soft formuna gizli alan (kaynak, kreatif) ve Nebim'e kod alanı eklenebilir mi; kasa ekranı nasıl?",
  "WhatsApp, Instagram DM ve JivoChat başvuruları bugün CRM'e nasıl düşüyor?",
  "“Nitelikli başvuru”yu nasıl tanımlıyorsunuz?",
  "Meta'da yaş ya da cinsiyet hedeflemesi yapılıyor mu, yoksa özel reklam kategorisi nedeniyle kapalı mı?",
  "Kampanya hedefi tıklama mı, başvuru mu? Meta neyi optimize ediyor?",
  "Başvuruyu yapan ile satın alan aynı kişi mi; taksit başvurusu kimin adına açılıyor?",
  "Bugün kreatif, mesaj ya da fiyat sunumu testi yapılıyor mu; sonuçlar neye göre değerlendiriliyor?",
  "Haftada kaç başvuru ve test ürünü kategorisinde kaç mağaza satışı oluyor? Test süresi buna göre hesaplanacak.",
  "Önümüzdeki 3–4 ayın kampanya takvimi nedir; test için istek dışı alınan, taksitli hangi ürün uygun?",
  "KVKK değerlendirmesini kim yapacak; 10 müşteri görüşmesi için müşteriye sizin üzerinizden ulaşabilir miyiz?",
];

/* ---------- Creative test example (brief s.11–13: "kreatif örneği") ---------- */

export const CREATIVE = {
  product: "Robot süpürge",
  spec: "Lazer navigasyonlu, otomatik boşaltma istasyonlu",
  price: "Peşin 24.999 TL",
  plan: "12 ay × 2.299 TL",
  why: [
    "İstek dışı alınır: bozulan bir ürünün yerine değil, kararla alınır",
    "Taksitle satılır, orta-üst fiyatlıdır",
    "Kullanımı kısa bir videoda gösterilebilir",
    "Mevsimselliği zayıf, yenileme döngüsü yok",
  ],
  alt: "Yedek aday: 55 inç televizyon. Seçim Nebim kategori verisiyle teyit edilir.",
  same: ["Ürün ve model", "Fiyat ve taksit teklifi", "CTA: Hemen başvur", "Yerleşim: Instagram akışı, 4:5", "Kitle ve bütçe payı", "Yayın dönemi", "Yönlendirilen sayfa"],
  diff: "Yalnız görsel çerçeve: A'da ürün ve fiyat öne çıkar, B'de ürünün evde kullanıldığı an.",
};

/* ---------- Research areas: outside the brief, for QualiFi Lab ---------- */

export type Research = {
  id: string;
  tab: string;
  tag: string;
  question: string;
  a: string;
  b: string;
  measure: string;
  evidence: string;
  role: string;
};

export const RESEARCH: Research[] = [
  {
    id: "fiyat", tab: "Fiyat sonu", tag: "Davranışsal fiyat",
    question: "Aylık taksit 999 TL mi, 1.000 TL mi yazılmalı? Anlamlı tarih sonları (19 Mayıs döneminde ,19 ile biten fiyat) bir etki yaratır mı?",
    a: "Aylık 1.000 TL", b: "Aylık 999 TL (toplam fiyat aynı)",
    measure: "Nitelikli başvuru oranı, eşleşen satış; kısa anketle marka güveni. Kollar bölge ya da döneme göre ayrılır, aynı ürüne aynı anda iki fiyat gösterilmez.",
    evidence: "Türkiye'de karışık: 9 ile biten fiyatın tercihi değiştirmediğini ve fiyat bilinci yüksek tüketicide güveni zedeleyebildiğini bulan çalışmalar var. Tarih sonları için kanıt bulamadım; önce küçük bir algı anketi.",
    role: "Anketi tasarlar, testi kurar ve analiz ederim.",
  },
  {
    id: "taksit", tab: "Taksit çerçevesi", tag: "Davranışsal fiyat",
    question: "Reklamda öne çıkan sayı aylık taksit mi olmalı, toplam fiyat mı?",
    a: "Peşin fiyat büyük, taksit küçük", b: "Aylık taksit büyük, peşin fiyat küçük",
    measure: "Nitelikli başvuru oranı ve taksit değerlendirmesinden geçme oranı. Aylık tutara çekilenler daha az mı onay alıyor?",
    evidence: "Uluslararası çalışmalar taksit vurgusunun ilgiyi artırdığını, toplam maliyet algısını zayıflattığını gösteriyor. Kredi kartsız taksit müşterisinde ayrıca ölçülmeli.",
    role: "Kreatifi hazırlar, başvuru ve onay verisini eşleştiririm.",
  },
  {
    id: "porsuk", tab: "Porsuk Su", tag: "Benim projem",
    question: "Sponsorlu ücretsiz su şişesindeki sürpriz QR, mağaza ziyaretine ölçülebilir şekilde dönüşür mü?",
    a: "Şişede düz QR: kampanya sayfası", b: "Şişede sürpriz QR: kişisel ön başvuru kodu (B'nin kod altyapısı, Q öneki)",
    measure: "Tarama oranı, koddan başvuru, kasada okunan kod. Şişe dağıtılan semt ile benzer semt karşılaştırılır.",
    evidence: "Ödüllü ve sürprizli QR'ın taramayı artırdığına dair saha kanıtı az; Porsuk prototipindeki tarama verisi ilk ipucu olur.",
    role: "Porsuk Su'yu ben geliştirdim: QR sistemi, sponsor paneli ve dağıtım bende.",
  },
  {
    id: "spotra", tab: "Spotra", tag: "Benim projem",
    question: "Mağaza çevresindeki mekân yüzeylerinde yerel reklam (kafe masa standı, kuaför aynası), Meta'nın zor ulaştığı 45–54 kadın kitleye daha iyi ulaşır mı?",
    a: "Yalnız Meta reklamı", b: "Meta + mağazanın 2 km çevresinde Spotra yerleşimleri, her yerleşime özel QR",
    measure: "Halka testi: iç halkadaki satış payı ve yaş/cinsiyet dağılımı; yerleşim başına tarama ve kod okunması.",
    evidence: "Demografi farkı (Meta 25–34 erkek, mağaza 45–54 kadın) bu soruyu doğrudan doğuruyor. Fiziksel yerel reklamın atıf kanıtı zayıf; QR bu boşluğu kapatır.",
    role: "Mekân anlaşmalarını sahada ben yaparım; QR ve kanıt fotoğrafı Spotra'da hazır.",
  },
  {
    id: "capa", tab: "Çapa fiyat", tag: "Davranışsal fiyat",
    question: "Üstü çizili eski fiyat, nitelikli başvuruyu artırır mı yoksa yalnız tıklamayı mı?",
    a: "Yalnız güncel fiyat", b: "Üstü çizili eski fiyat + güncel fiyat",
    measure: "Tıklama ile nitelikli başvuru ayrı ayrı; fark yalnız tıklamadaysa çapa etkisi niteliksiz ilgi getiriyor demektir.",
    evidence: "Çapa etkisi literatürde güçlü. Türkiye'de indirim öncesi fiyat gösterimi mevzuata tabi; hukuk onayı şart.",
    role: "Test kurgusu ve analiz.",
  },
];

/* ---------- Gender gap: impressions skew male, store customers skew female ---------- */

export const GAP_CAUSES: { id: string; cause: string; check: string; ifTrue: string; action: string }[] = [
  { id: "hedef", cause: "Hedefleme bilinçli olarak böyle", check: "Reklam setlerinin kitle ayarları", ifTrue: "Fark bir tercihten geliyor, hata değil.", action: "Kitle testi: mevcut kitle ile kadın kitleyi de kapsayan kitle." },
  { id: "kategori", cause: "Cinsiyet hedeflemesi kapalı (özel reklam kategorisi)", check: "Taksitli ürün reklamlarının Meta'daki reklam kategorisi", ifTrue: "Kadınlara cinsiyetle ulaşılamaz.", action: "Kreatif, mesaj ve yerleşimle ulaşmak; mağaza müşterisine benzer kitle." },
  { id: "algoritma", cause: "Meta'nın dağıtımı erkeğe kayıyor", check: "Kampanya hedefi; hedeflenen kitle ile teslim edilen kitlenin kırılımı", ifTrue: "Meta en ucuz tıklamayı buluyor, satış getiren kişiyi değil.", action: "Optimizasyonu tıklamadan nitelikli başvuruya çevirmek; kreatif testini cinsiyete göre okumak." },
  { id: "hane", cause: "Başvuran ile satın alan farklı kişi", check: "Aynı telefon formda erkek, kasada kadın adıyla mı? Kasada “reklamı kim gördü?” sorusu", ifTrue: "Süreç zaten çalışıyor; kadınlara reklam göstermek satışı artırmayabilir.", action: "Ölçümü haneye taşımak: B kodu eşe devredilebilir, satış başvuruya bağlanır." },
  { id: "birim", cause: "Ölçüm birimi farklı", check: "Görüntüleme yerine tekil erişim; cinsiyeti bilinmeyen mağaza kayıtları", ifTrue: "Fark gerçekte daha küçük olabilir.", action: "Önce veriyi aynı birime çekmek, sonra yorumlamak." },
];
