// ÖRNEK VERİ. Gerçek işletme değildir. Adlar, konumlar ve sayılar uydurma örneklerdir;
// yalnızca demonun nasıl çalıştığını göstermek içindir.

// Harita merkezi: Özyeğin Üniversitesi Çekmeköy kampüsü çevresi.
// VARSAYIM: Yaklaşık koordinat. Talha sahada doğrulamalı (BACKLOG).
export const HARITA_MERKEZI = { lat: 41.0306, lng: 29.2589, zoom: 15 };

export const MEKAN_TURLERI = {
  kafe: "Kafe",
  kirtasiye: "Kırtasiye / fotokopi",
  spor: "Spor salonu",
  yurt: "Özel yurt",
  kuafor: "Kuaför / berber",
  coworking: "Coworking",
};

export const YUZEY_TURLERI = {
  tuvalet: "Tuvalet kapısı arkası",
  ayna: "Ayna / lavabo",
  masa: "Masa standı",
  altlik: "Bardak altlığı",
  asansor: "Asansör panosu",
  soyunma: "Soyunma odası panosu",
  tezgah: "Tezgâh / bekleme alanı",
};

export const YASAK_KATEGORILER = ["alkol", "tütün", "bahis", "kumar", "siyasi"];

export const MEKANLAR = [
  { id: "M-001", ad: "Örnek Kafe A", tur: "kafe", semt: "Örnek Mahalle 1", lat: 41.0321, lng: 29.2548, kitle: ["öğrenci"], kitleCarpani: 1.0, semtCarpani: 1.0 },
  { id: "M-002", ad: "Örnek Kafe B", tur: "kafe", semt: "Örnek Mahalle 1", lat: 41.0289, lng: 29.2622, kitle: ["öğrenci", "akademisyen"], kitleCarpani: 1.0, semtCarpani: 1.0 },
  { id: "M-003", ad: "Örnek Kırtasiye", tur: "kirtasiye", semt: "Örnek Mahalle 2", lat: 41.0336, lng: 29.2611, kitle: ["öğrenci"], kitleCarpani: 1.0, semtCarpani: 1.0 },
  { id: "M-004", ad: "Örnek Spor Salonu", tur: "spor", semt: "Örnek Mahalle 2", lat: 41.0274, lng: 29.2566, kitle: ["öğrenci", "genç çalışan"], kitleCarpani: 1.2, semtCarpani: 1.0 },
  { id: "M-005", ad: "Örnek Öğrenci Yurdu", tur: "yurt", semt: "Örnek Mahalle 3", lat: 41.0352, lng: 29.2575, kitle: ["öğrenci"], kitleCarpani: 1.0, semtCarpani: 1.0 },
  { id: "M-006", ad: "Örnek Berber", tur: "kuafor", semt: "Örnek Mahalle 3", lat: 41.0298, lng: 29.2532, kitle: ["öğrenci", "yerel"], kitleCarpani: 1.0, semtCarpani: 1.0 },
  { id: "M-007", ad: "Örnek Çalışma Alanı", tur: "coworking", semt: "Örnek Mahalle 1", lat: 41.0315, lng: 29.2650, kitle: ["öğrenci", "girişimci"], kitleCarpani: 1.2, semtCarpani: 1.0 },
];

// Yüzey alanları operasyon/mekan-envanteri.md ile aynı adlandırmayı izler.
export const YUZEYLER = [
  { id: "M-001-Y1", mekanId: "M-001", tur: "tuvalet", adet: 2, genislikCm: 21, yukseklikCm: 29.7, gunlukZiyaretci: 300, acikGun: 7, erisimOrani: 0.35, beklemeSn: 60, gorunurluk: 1.0 },
  { id: "M-001-Y2", mekanId: "M-001", tur: "masa", adet: 12, genislikCm: 10, yukseklikCm: 15, gunlukZiyaretci: 300, acikGun: 7, erisimOrani: 0.8, beklemeSn: 20, gorunurluk: 0.6 },
  { id: "M-001-Y3", mekanId: "M-001", tur: "altlik", adet: 200, genislikCm: 9, yukseklikCm: 9, gunlukZiyaretci: 300, acikGun: 7, erisimOrani: 0.5, beklemeSn: 15, gorunurluk: 0.6 },
  { id: "M-002-Y1", mekanId: "M-002", tur: "tuvalet", adet: 1, genislikCm: 21, yukseklikCm: 29.7, gunlukZiyaretci: 220, acikGun: 7, erisimOrani: 0.35, beklemeSn: 60, gorunurluk: 1.0 },
  { id: "M-002-Y2", mekanId: "M-002", tur: "ayna", adet: 1, genislikCm: 14.8, yukseklikCm: 21, gunlukZiyaretci: 220, acikGun: 7, erisimOrani: 0.35, beklemeSn: 20, gorunurluk: 0.8 },
  { id: "M-003-Y1", mekanId: "M-003", tur: "tezgah", adet: 1, genislikCm: 29.7, yukseklikCm: 42, gunlukZiyaretci: 180, acikGun: 6, erisimOrani: 0.9, beklemeSn: 120, gorunurluk: 0.6 },
  { id: "M-004-Y1", mekanId: "M-004", tur: "soyunma", adet: 2, genislikCm: 29.7, yukseklikCm: 42, gunlukZiyaretci: 250, acikGun: 7, erisimOrani: 0.7, beklemeSn: 30, gorunurluk: 0.8 },
  { id: "M-004-Y2", mekanId: "M-004", tur: "ayna", adet: 3, genislikCm: 14.8, yukseklikCm: 21, gunlukZiyaretci: 250, acikGun: 7, erisimOrani: 0.6, beklemeSn: 20, gorunurluk: 0.8 },
  { id: "M-005-Y1", mekanId: "M-005", tur: "asansor", adet: 2, genislikCm: 29.7, yukseklikCm: 42, gunlukZiyaretci: 150, acikGun: 7, erisimOrani: 0.9, beklemeSn: 40, gorunurluk: 1.0 },
  { id: "M-006-Y1", mekanId: "M-006", tur: "ayna", adet: 2, genislikCm: 14.8, yukseklikCm: 21, gunlukZiyaretci: 40, acikGun: 6, erisimOrani: 0.9, beklemeSn: 300, gorunurluk: 1.0 },
  { id: "M-007-Y1", mekanId: "M-007", tur: "masa", adet: 20, genislikCm: 10, yukseklikCm: 15, gunlukZiyaretci: 120, acikGun: 6, erisimOrani: 0.9, beklemeSn: 60, gorunurluk: 0.6 },
  { id: "M-007-Y2", mekanId: "M-007", tur: "tuvalet", adet: 1, genislikCm: 21, yukseklikCm: 29.7, gunlukZiyaretci: 120, acikGun: 6, erisimOrani: 0.5, beklemeSn: 60, gorunurluk: 1.0 },
];

export const PAKETLER = [
  {
    id: "P-SINAV",
    ad: "Sınav haftası paketi",
    aciklama: "Kampüs çevresinde 2 hafta: kafe, kırtasiye ve yurt. Öğrencinin sınav döneminde en çok uğradığı yerler.",
    yuzeyIdler: ["M-001-Y1", "M-002-Y1", "M-003-Y1", "M-005-Y1", "M-007-Y2"],
    hafta: 2,
  },
  {
    id: "P-TUVALET",
    ad: "Tuvalet kapısı paketi",
    aciklama: "Bekleme süresi en uzun, en dikkat çeken yüzeyler. 4 hafta.",
    yuzeyIdler: ["M-001-Y1", "M-002-Y1", "M-007-Y2"],
    hafta: 4,
  },
  {
    id: "P-SPOR",
    ad: "Hareketli kampüs paketi",
    aciklama: "Spor salonu, berber ve coworking: genç çalışan ve öğrenci karışık kitle. 2 hafta.",
    yuzeyIdler: ["M-004-Y1", "M-004-Y2", "M-006-Y1", "M-007-Y1"],
    hafta: 2,
  },
];

/** Bir yüzeyi mekânının kitle ve semt çarpanlarıyla birleştirir. */
export function yuzeyDetay(yuzeyId, mekanlar = MEKANLAR, yuzeyler = YUZEYLER) {
  const y = yuzeyler.find((x) => x.id === yuzeyId);
  if (!y) return null;
  const m = mekanlar.find((x) => x.id === y.mekanId);
  return { ...y, mekan: m, kitleCarpani: m?.kitleCarpani ?? 1, semtCarpani: m?.semtCarpani ?? 1 };
}
