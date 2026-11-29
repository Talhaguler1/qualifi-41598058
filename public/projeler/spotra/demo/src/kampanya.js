// Kampanya, yerleşim kodu, kanıt ve tarama mantığı. Saf fonksiyonlar; durum nesnesi üzerinde çalışır.
import { YASAK_KATEGORILER, yuzeyDetay } from "./data.js?v=79f8ac0";
import { kampanyaTutari } from "./pricing.js?v=79f8ac0";

export const DURUMLAR = {
  talep: "Talep alındı",
  onaylandi: "Mekân onayı alındı",
  yayinda: "Yayında",
  bitti: "Bitti",
};

/** "M-001-Y1" + 3 → "K003-M001-Y1" */
export function yerlesimKodu(kampanyaNo, yuzeyId) {
  const k = "K" + String(kampanyaNo).padStart(3, "0");
  return `${k}-${yuzeyId.replace(/^M-/, "M")}`;
}

/** Demo içinde kısa link uygulamanın kendi tarama rotasıdır. Canlıda yönlendirme sunucusu olur. */
export function kisaLink(kod) {
  return `#/s/${kod.toLowerCase()}`;
}

export function icerikKontrol(metin) {
  const k = String(metin || "").toLocaleLowerCase("tr-TR");
  const bulunan = YASAK_KATEGORILER.filter((y) => k.includes(y));
  return { uygun: bulunan.length === 0, bulunan };
}

/** Sepetten kampanya talebi oluşturur. Yeni durum ve kampanya döner. */
export function talepOlustur(durum, { reklamveren, kategori, hedefUrl, baslangic, hafta }, simdi = new Date()) {
  if (!reklamveren || !String(reklamveren).trim()) throw new Error("Reklamveren adı gerekli");
  if (!durum.sepet.length) throw new Error("Önce en az bir yüzey seçin");
  const kontrol = icerikKontrol(`${reklamveren} ${kategori}`);
  if (!kontrol.uygun) throw new Error(`İçerik politikası: ${kontrol.bulunan.join(", ")} kabul edilmiyor`);
  const h = Number(hafta);
  const yuzeyler = durum.sepet.map((id) => {
    const y = yuzeyDetay(id);
    if (!y) throw new Error(`Bilinmeyen yüzey: ${id}`);
    const mf = durum.mekanFiyatlari[id];
    return typeof mf === "number" ? { ...y, mekanFiyatTl: mf } : y;
  });
  const tutar = kampanyaTutari(yuzeyler, h);
  const no = durum.sayac + 1;
  const kampanya = {
    id: "K" + String(no).padStart(3, "0"),
    no,
    reklamveren: String(reklamveren).trim(),
    kategori: String(kategori || "").trim(),
    hedefUrl: guvenliUrl(hedefUrl),
    baslangic: baslangic || simdi.toISOString().slice(0, 10),
    hafta: h,
    durum: "talep",
    olusturma: simdi.toISOString(),
    tutar,
    yerlesimler: durum.sepet.map((yuzeyId) => {
      const kod = yerlesimKodu(no, yuzeyId);
      return { yuzeyId, kod, kisaLink: kisaLink(kod), kanitlar: [] };
    }),
  };
  durum.kampanyalar.unshift(kampanya);
  durum.sayac = no;
  durum.sepet = [];
  return { durum, kampanya };
}

export function guvenliUrl(u) {
  const s = String(u || "").trim();
  if (!s) return "";
  try {
    const url = new URL(s.includes("://") ? s : `https://${s}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

export function durumDegistir(durum, kampanyaId, yeni) {
  if (!DURUMLAR[yeni]) throw new Error("Geçersiz durum");
  const k = durum.kampanyalar.find((x) => x.id === kampanyaId);
  if (!k) throw new Error("Kampanya bulunamadı");
  k.durum = yeni;
  return durum;
}

export function kanitEkle(durum, kampanyaId, yuzeyId, { dataUrl, tarih }) {
  const k = durum.kampanyalar.find((x) => x.id === kampanyaId);
  const y = k?.yerlesimler.find((x) => x.yuzeyId === yuzeyId);
  if (!y) throw new Error("Yerleşim bulunamadı");
  const id = `${y.kod}-KN${y.kanitlar.length + 1}`;
  y.kanitlar.push({ id, tarih, dataUrl, onay: null });
  return durum;
}

export function kanitKarar(durum, kampanyaId, kanitId, onay) {
  for (const y of durum.kampanyalar.find((x) => x.id === kampanyaId)?.yerlesimler ?? []) {
    const kn = y.kanitlar.find((x) => x.id === kanitId);
    if (kn) {
      kn.onay = Boolean(onay);
      return durum;
    }
  }
  throw new Error("Kanıt bulunamadı");
}

/** Bir yerleşim için ödeme serbest mi? En az bir onaylı kanıt gerekir. */
export function odemeSerbest(yerlesim) {
  return yerlesim.kanitlar.some((k) => k.onay === true);
}

export function koduBul(durum, kodKucuk) {
  const hedef = String(kodKucuk).toUpperCase();
  for (const k of durum.kampanyalar) {
    const y = k.yerlesimler.find((x) => x.kod === hedef);
    if (y) return { kampanya: k, yerlesim: y };
  }
  return null;
}

export function taramaKaydet(durum, kod, { zaman = new Date(), anahtar, cihaz = "bilinmiyor" } = {}) {
  durum.taramalar.push({ kod, zaman: zaman.toISOString(), anahtar: anahtar || "anonim", cihaz });
  return durum;
}

/**
 * Kampanya tarama özeti. Tekil = aynı gün aynı anahtar bir kez.
 * Aynı anahtardan 10 sn içinde gelen tekrarlar sayılmaz (önizleme/çift tarama filtresi).
 */
export function taramaOzeti(durum, kampanya) {
  const kodlar = new Set(kampanya.yerlesimler.map((y) => y.kod));
  const ilgili = durum.taramalar
    .filter((t) => kodlar.has(t.kod))
    .sort((a, b) => a.zaman.localeCompare(b.zaman));
  const sonGorulme = new Map();
  const gecerli = [];
  for (const t of ilgili) {
    const a = `${t.kod}|${t.anahtar}`;
    const zaman = Date.parse(t.zaman);
    const son = sonGorulme.get(a);
    sonGorulme.set(a, zaman);
    if (son !== undefined && zaman - son < 10_000) continue;
    gecerli.push(t);
  }
  const yerlesim = {};
  const gun = {};
  for (const y of kampanya.yerlesimler) yerlesim[y.kod] = { tarama: 0, tekil: 0, _set: new Set() };
  for (const t of gecerli) {
    const g = t.zaman.slice(0, 10);
    const s = yerlesim[t.kod];
    s.tarama++;
    const tk = `${g}|${t.anahtar}`;
    if (!s._set.has(tk)) { s._set.add(tk); s.tekil++; }
    gun[g] = (gun[g] || 0) + 1;
  }
  for (const k of Object.keys(yerlesim)) delete yerlesim[k]._set;
  const toplam = Object.values(yerlesim).reduce((t, s) => t + s.tarama, 0);
  const tekil = Object.values(yerlesim).reduce((t, s) => t + s.tekil, 0);
  return { toplam, tekil, yerlesim, gun };
}

/**
 * Demo: Paneli göstermek için uydurma taramalar üretir. Anahtarlar "ornek-" ile başlar.
 * rastgele: [0,1) üreten fonksiyon (testte sabitlenir).
 */
export function ornekTaramalar(durum, kampanyaId, rastgele = Math.random) {
  const k = durum.kampanyalar.find((x) => x.id === kampanyaId);
  if (!k) throw new Error("Kampanya bulunamadı");
  const bas = Date.parse(k.baslangic + "T09:00:00");
  const gunSayisi = Math.max(1, Math.min(k.hafta * 7, 14));
  k.yerlesimler.forEach((y, i) => {
    const adet = 3 + ((i * 7 + y.kod.length) % 9);
    for (let j = 0; j < adet; j++) {
      const zaman = new Date(bas + Math.floor(rastgele() * gunSayisi) * 864e5 + Math.floor(rastgele() * 12 * 36e5));
      taramaKaydet(durum, y.kod, { zaman, anahtar: "ornek-" + Math.floor(rastgele() * 36 ** 5).toString(36), cihaz: "mobil" });
    }
  });
  return durum;
}
