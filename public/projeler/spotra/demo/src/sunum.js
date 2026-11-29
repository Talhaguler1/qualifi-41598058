// Sunum modu: görüşmede demoyu adım adım göstermek için rehber.
// Saf fonksiyonlar: DOM kullanmaz. app.js paneli çizer ve adımlara gider.
import { PAKETLER } from "./data.js?v=145e2b1";
import { talepOlustur, ornekTaramalar } from "./kampanya.js?v=145e2b1";

const ORNEK_PAKET = "P-SINAV";

// rota içindeki {k} son kampanyanın kimliği, {kod} ilk yerleşimin küçük harfli kodu ile doldurulur.
// hazirla: adıma gitmeden önce gereken örnek veri ("sepet" < "kampanya" < "tarama").
export const IZLER = {
  mekan: {
    ad: "Mekân sahibine göster",
    adimlar: [
      { baslik: "Mekânınız haritada", metin: "Reklamveren kampüs çevresindeki mekânları haritada ve listede görür, türe ve yüzeye göre süzer. Mekânlar örnektir.", rota: "#/" },
      { baslik: "Fiyatı siz belirlersiniz", metin: "Öneri; ziyaretçi, bekleme süresi ve görünürlükten hesaplanır. Aşağıdaki \"Mekânın onayladığı haftalık fiyat\" kutusuna kendi rakamınızı yazıp kaydedin: katalogdaki fiyat değişir.", rota: "#/yuzey/M-001-Y1" },
      { baslik: "Paketlere girersiniz", metin: "Mekânınız kampüs paketlerine eklenir. Reklamvereni tek başınıza bulmanız gerekmez.", rota: "#/paketler" },
      { baslik: "İstemediğiniz reklam gelmez", metin: "Kategoriye \"alkol\" yazıp talebi göndermeyi deneyin: reddedilir. Alkol, tütün, bahis/kumar ve siyasi reklam kabul edilmez. Mekân kendi yasaklarını da ekler.", rota: "#/sepet", hazirla: "sepet" },
      { baslik: "Fotoğraf gelince ödeme", metin: "Reklam asılınca telefonla tarihli fotoğraf yüklersiniz. Onaylanınca yerleşim \"Ödeme serbest\" olur. Bir yerleşimde \"Kanıt fotoğrafı yükle\"yi deneyin.", rota: "#/kampanya/{k}", hazirla: "kampanya" },
      { baslik: "Reklamveren sonucu görür", metin: "Her yerleşimin ayrı QR'ı var. Reklamveren hangi mekânın tarandığını görür; bu yüzden mekânınız ölçülebilir bir mecra olur. Taramalar örnektir.", rota: "#/kampanya/{k}/tarama", hazirla: "tarama" },
      { baslik: "Dürüst olalım", metin: "Spotra yeni başlıyor, henüz yapılmış bir kampanya yok ve gelir garantisi verilmiyor. Listelemek sizi bağlamaz. Sizden 3 şey: hangi yüzeyler, haftalık taban fiyat, istemediğiniz kategoriler.", rota: "#/hakkinda" },
    ],
  },
  marka: {
    ad: "Markaya göster",
    adimlar: [
      { baslik: "Semte ve kitleye göre seçin", metin: "Kampüs çevresindeki kafe, kırtasiye, yurt, spor salonu yüzeyleri. Türe ve yüzeye göre süzün. Mekânlar örnektir.", rota: "#/" },
      { baslik: "Şeffaf fiyat", metin: "Haftalık gösterim × CPM. CPM, Türkiye Meta CPM'inden başlar (28 TL, doğrulanmamış kaynak). Girdileri değiştirip öneriyi canlı görün. Rakamlar teklif değildir.", rota: "#/yuzey/M-001-Y1" },
      { baslik: "Hazır paketler", metin: "Tek tıkla birkaç mekân ve hafta. Tutar mekân fiyatlarından toplanır.", rota: "#/paketler" },
      { baslik: "Açık döküm", metin: "Mekân payı, %20 hizmet bedeli ve baskı tahmini ayrı satırlarda. Belediye vergisi uzman görüşüyle netleşecek. Süreyi değiştirip toplamı izleyin.", rota: "#/sepet", hazirla: "sepet" },
      { baslik: "Her yerleşime ayrı QR ve kanıt", metin: "Mekân montaj günü ve haftada bir tarihli fotoğraf yükler. Siz de burada görürsünüz.", rota: "#/kampanya/{k}", hazirla: "kampanya" },
      { baslik: "Ölçüm paneli", metin: "Toplam ve tekil tarama, günlük grafik, mekân kırılımı, tarama başına maliyet, CSV. Gösterilen taramalar örnektir.", rota: "#/kampanya/{k}/tarama", hazirla: "tarama" },
      { baslik: "Telefonla taranınca", metin: "QR okutulunca tarama kaydedilir ve ziyaretçi hedef sayfanıza gider. Demoda önce bu ara ekran görünür.", rota: "#/s/{kod}", hazirla: "kampanya" },
    ],
  },
};

export function izGecerli(iz) {
  return Object.prototype.hasOwnProperty.call(IZLER, iz);
}

/** Adım bilgisi; iz ya da sıra geçersizse null. */
export function sunumAdimi(iz, i) {
  if (!izGecerli(iz)) return null;
  const adimlar = IZLER[iz].adimlar;
  if (!Number.isInteger(i) || i < 0 || i >= adimlar.length) return null;
  return { iz, i, toplam: adimlar.length, adim: adimlar[i], ilk: i === 0, son: i === adimlar.length - 1, izAdi: IZLER[iz].ad };
}

/** Adımın gerektirdiği örnek veriyi durum üzerinde hazırlar (gerekirse). Durumu döndürür. */
export function adimHazirla(durum, hazirla, { simdi = new Date(), rastgele = Math.random } = {}) {
  if (!hazirla) return durum;
  const paket = PAKETLER.find((p) => p.id === ORNEK_PAKET);
  if (hazirla === "sepet") {
    if (!durum.sepet.length) { durum.sepet = [...paket.yuzeyIdler]; durum.taslakHafta = paket.hafta; }
    return durum;
  }
  if (!durum.kampanyalar.length) {
    const eskiSepet = durum.sepet;
    durum.sepet = [...paket.yuzeyIdler];
    durum = talepOlustur(durum, {
      reklamveren: "Örnek Marka (sunum)", kategori: "kafe", hedefUrl: "", baslangic: simdi.toISOString().slice(0, 10), hafta: paket.hafta,
    }, simdi).durum;
    durum.sepet = eskiSepet;
  }
  if (hazirla === "tarama") {
    const k = durum.kampanyalar[0];
    const kodlar = new Set(k.yerlesimler.map((y) => y.kod));
    if (!durum.taramalar.some((t) => kodlar.has(t.kod))) durum = ornekTaramalar(durum, k.id, rastgele);
  }
  return durum;
}

/** Adımın gideceği hash. Gerekli kampanya yoksa null. */
export function adimRotasi(adim, durum) {
  const k = durum.kampanyalar[0];
  if (/\{k\}|\{kod\}/.test(adim.rota) && !k) return null;
  return adim.rota.replace("{k}", k?.id ?? "").replace("{kod}", (k?.yerlesimler[0]?.kod ?? "").toLowerCase());
}
