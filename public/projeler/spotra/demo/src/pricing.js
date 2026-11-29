// Fiyat formülü v1. Kaynak ve varsayımlar: ../../fiyat/formul.md
// Saf fonksiyonlar: DOM ya da depolama kullanmaz, testlerde doğrudan çağrılır.

export const AYAR = {
  metaCpmTl: 28, // M: Türkiye Facebook CPM ortalaması (ajans blogu, doğrulanmadı)
  fizikselPrim: 1.0, // P: ABD mekân içi CPM / Meta CPM aralığı 0,5–2,3. 1,0 VARSAYIM
  beklemeReferansSn: 10, // VARSAYIM
  beklemeTavan: 3, // VARSAYIM
  hizmetBedeliOrani: 0.2, // ROADMAP taslağı
};

const yuvarla = (x, basamak = 2) => {
  const k = 10 ** basamak;
  return Math.round((x + Number.EPSILON) * k) / k;
};

export function beklemeKatsayisi(beklemeSn, ayar = AYAR) {
  if (!(beklemeSn > 0)) return 0;
  return Math.min(beklemeSn / ayar.beklemeReferansSn, ayar.beklemeTavan);
}

/** Haftalık ağırlıklı gösterim: G = Z × A × E × D × V */
export function haftalikGosterim(g, ayar = AYAR) {
  const { gunlukZiyaretci, acikGun, erisimOrani, beklemeSn, gorunurluk } = g;
  for (const [ad, v] of Object.entries({ gunlukZiyaretci, acikGun, erisimOrani, gorunurluk })) {
    if (typeof v !== "number" || Number.isNaN(v) || v < 0) throw new Error(`Geçersiz değer: ${ad}`);
  }
  if (acikGun > 7) throw new Error("Haftada en fazla 7 gün açık olunabilir");
  if (erisimOrani > 1 || gorunurluk > 1) throw new Error("Oranlar 0 ile 1 arasında olmalı");
  return gunlukZiyaretci * acikGun * erisimOrani * beklemeKatsayisi(beklemeSn, ayar) * gorunurluk;
}

/** CPM = M × P × K × S */
export function cpm({ kitleCarpani = 1, semtCarpani = 1 } = {}, ayar = AYAR) {
  return ayar.metaCpmTl * ayar.fizikselPrim * kitleCarpani * semtCarpani;
}

/** Bir yüzey için haftalık fiyat önerisi ve dökümü. */
export function fiyatOner(yuzey, ayar = AYAR) {
  const G = haftalikGosterim(yuzey, ayar);
  const c = cpm(yuzey, ayar);
  const formul = (G / 1000) * c;
  const taban = typeof yuzey.tabanTl === "number" ? yuzey.tabanTl : 0;
  const oneri = Math.max(formul, taban);
  return {
    gosterim: Math.round(G),
    bekleme: yuvarla(beklemeKatsayisi(yuzey.beklemeSn, ayar)),
    cpm: yuvarla(c),
    formulTl: yuvarla(formul),
    tabanTl: taban,
    oneriTl: yuvarla(oneri),
  };
}

/** Mekânın onayladığı fiyat varsa o, yoksa öneri kullanılır. */
export function haftalikMekanFiyati(yuzey, ayar = AYAR) {
  if (typeof yuzey.mekanFiyatTl === "number" && yuzey.mekanFiyatTl > 0) return yuzey.mekanFiyatTl;
  return fiyatOner(yuzey, ayar).oneriTl;
}

/**
 * Kampanya tutarı. Mekân, fiyatının tamamını alır; hizmet bedeli reklamverenden.
 * Baskı/montaj ve belediye vergisi burada yok: teklifte ayrı satır.
 */
export function kampanyaTutari(yuzeyler, hafta, ayar = AYAR) {
  if (!Number.isInteger(hafta) || hafta < 1) throw new Error("Hafta sayısı en az 1 olmalı");
  const satirlar = yuzeyler.map((y) => {
    const haftalik = haftalikMekanFiyati(y, ayar);
    return { id: y.id, haftalik, toplam: yuvarla(haftalik * hafta) };
  });
  const mekanToplam = yuvarla(satirlar.reduce((t, s) => t + s.toplam, 0));
  const hizmet = yuvarla(mekanToplam * ayar.hizmetBedeliOrani);
  return { satirlar, hafta, mekanToplam, hizmetBedeli: hizmet, alanToplam: yuvarla(mekanToplam + hizmet) };
}

export function tl(x) {
  return new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x) + " TL";
}
