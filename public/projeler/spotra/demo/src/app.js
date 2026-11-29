// Tarayıcı girişi: yönlendirme, olaylar, harita, QR, fotoğraf küçültme.
import { olusturStore } from "./store.js?v=ea084ed";
import { rotaCoz } from "./router.js?v=ea084ed";
import * as V from "./views.js?v=ea084ed";
import { MEKANLAR, YUZEYLER, PAKETLER, HARITA_MERKEZI, YUZEY_TURLERI, MEKAN_TURLERI, yuzeyDetay } from "./data.js?v=ea084ed";
import { fiyatOner } from "./pricing.js?v=ea084ed";
import { talepOlustur, durumDegistir, kanitEkle, kanitKarar, koduBul, taramaKaydet, taramaOzeti } from "./kampanya.js?v=ea084ed";

const store = olusturStore();
const kok = document.getElementById("icerik");
let filtre = {};
let harita = null;
let sonHata = "";

function bildir(mesaj, tur = "bilgi") {
  const el = document.getElementById("bildirim");
  el.textContent = mesaj;
  el.dataset.tur = tur;
  el.hidden = false;
  clearTimeout(bildir._t);
  bildir._t = setTimeout(() => (el.hidden = true), 3500);
}

function kaydet(fn, basariMesaji) {
  const ok = store.guncelle(fn);
  if (!ok) bildir("Tarayıcı depolama alanı doldu. Son değişiklik bu sekme kapanınca kaybolabilir.", "hata");
  else if (basariMesaji) bildir(basariMesaji);
  return ok;
}

function cihazAnahtari() {
  // Demo: tekil sayım için bu tarayıcıya rastgele bir anahtar. Kişisel veri değildir.
  try {
    let a = localStorage.getItem("spotra-demo-cihaz");
    if (!a) { a = Math.random().toString(36).slice(2, 10); localStorage.setItem("spotra-demo-cihaz", a); }
    return a;
  } catch { return "anonim"; }
}

function qrSvg(metin) {
  const tam = new URL(metin, location.href).href;
  if (typeof globalThis.qrcode !== "function") return `<div class="qr-yok">QR</div>`;
  const q = globalThis.qrcode(0, "M");
  q.addData(tam);
  q.make();
  return q.createSvgTag({ cellSize: 3, margin: 2, scalable: true });
}

function sepetRozeti() {
  const n = store.get().sepet.length;
  const el = document.getElementById("sepet-sayi");
  el.textContent = n;
  el.hidden = n === 0;
}

function aktifSekme(ad) {
  document.querySelectorAll("nav a[data-rota]").forEach((a) => a.classList.toggle("aktif", a.dataset.rota === ad));
}

function haritaKur() {
  if (harita) { harita.remove(); harita = null; }
  const el = document.getElementById("harita");
  if (!el) return;
  if (typeof globalThis.L === "undefined") {
    el.innerHTML = `<p class="harita-yok">Harita yüklenemedi (internet bağlantısı gerekebilir). Liste aşağıda.</p>`;
    return;
  }
  const L = globalThis.L;
  harita = L.map(el, { scrollWheelZoom: false }).setView([HARITA_MERKEZI.lat, HARITA_MERKEZI.lng], HARITA_MERKEZI.zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(harita);
  L.circleMarker([HARITA_MERKEZI.lat, HARITA_MERKEZI.lng], { radius: 9, color: "#111", fillColor: "#FF3B30", fillOpacity: 1 })
    .addTo(harita).bindPopup("Kampüs (yaklaşık konum)");
  for (const m of MEKANLAR) {
    if (filtre.mekan && m.tur !== filtre.mekan) continue;
    const yz = YUZEYLER.filter((y) => y.mekanId === m.id && (!filtre.yuzey || y.tur === filtre.yuzey));
    if (!yz.length) continue;
    const ic = yz.map((y) => `<a href="#/yuzey/${V.esc(y.id)}">${V.esc(YUZEY_TURLERI[y.tur])}</a>`).join("<br/>");
    L.circleMarker([m.lat, m.lng], { radius: 8, color: "#111", weight: 2, fillColor: "#FFD400", fillOpacity: 1 })
      .addTo(harita)
      .bindPopup(`<strong>${V.esc(m.ad)}</strong> (örnek)<br/><small>${V.esc(MEKAN_TURLERI[m.tur])}</small><br/>${ic}`);
  }
  // Yazı tipi ve düzen oturunca karo hesabını yenile (yarım yüklenen harita sorununu önler).
  setTimeout(() => harita && harita.invalidateSize(), 200);
}

function ciz() {
  const durum = store.get();
  const r = rotaCoz(location.hash);
  aktifSekme(r.ad === "yuzey" ? "katalog" : r.ad === "kampanya" || r.ad === "tarama" ? "kampanyalar" : r.ad);
  let html;
  switch (r.ad) {
    case "katalog": html = V.katalog(durum, filtre); break;
    case "yuzey": html = V.yuzeySayfasi(durum, r.param); break;
    case "paketler": html = V.paketler(durum); break;
    case "sepet": html = V.sepet(durum, sonHata); break;
    case "kampanyalar": html = V.kampanyalar(durum); break;
    case "kampanya": html = V.kampanyaSayfasi(durum, r.param, qrSvg); break;
    case "tarama": html = V.taramaPaneli(durum, r.param); break;
    case "qr": html = qrRotasi(r.param); break;
    case "hakkinda": html = V.hakkinda(); break;
    default: html = V.bulunamadi();
  }
  sonHata = "";
  kok.innerHTML = html;
  sepetRozeti();
  if (r.ad === "katalog") haritaKur();
  else if (harita) { harita.remove(); harita = null; }
}

function qrRotasi(kod) {
  const durum = store.get();
  const b = koduBul(durum, kod);
  if (b && b.kampanya.durum !== "bitti") {
    // Aynı sayfa yeniden çizilince çift kayıt olmasın diye kısa süreli kilit.
    const kilit = `${kod}|${Math.floor(Date.now() / 10_000)}`;
    if (qrRotasi._son !== kilit) {
      qrRotasi._son = kilit;
      const cihaz = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobil" : "masaüstü";
      store.guncelle((d) => taramaKaydet(d, b.yerlesim.kod, { anahtar: cihazAnahtari(), cihaz }));
    }
  }
  return V.qrSayfasi(store.get(), kod);
}

async function fotoKucult(dosya, enBuyuk = 640) {
  const url = URL.createObjectURL(dosya);
  try {
    const img = await new Promise((coz, red) => {
      const i = new Image();
      i.onload = () => coz(i);
      i.onerror = () => red(new Error("Görsel okunamadı"));
      i.src = url;
    });
    const o = Math.min(1, enBuyuk / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * o);
    c.height = Math.round(img.height * o);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ornekTaramaEkle(kampanyaId) {
  kaydet((d) => {
    const k = d.kampanyalar.find((x) => x.id === kampanyaId);
    const bas = Date.parse(k.baslangic + "T09:00:00");
    const gunSayisi = Math.max(1, Math.min(k.hafta * 7, 14));
    k.yerlesimler.forEach((y, i) => {
      const adet = 3 + ((i * 7 + y.kod.length) % 9);
      for (let j = 0; j < adet; j++) {
        const zaman = new Date(bas + Math.floor(Math.random() * gunSayisi) * 864e5 + Math.floor(Math.random() * 12 * 36e5));
        taramaKaydet(d, y.kod, { zaman, anahtar: "ornek-" + Math.random().toString(36).slice(2, 7), cihaz: "mobil" });
      }
    });
    return d;
  }, "Örnek taramalar eklendi");
  ciz();
}

function csvIndir(kampanyaId) {
  const d = store.get();
  const k = d.kampanyalar.find((x) => x.id === kampanyaId);
  const o = taramaOzeti(d, k);
  const satir = [["kampanya", "kod", "mekan", "yuzey", "tarama", "tekil"]];
  for (const y of k.yerlesimler) {
    const yd = yuzeyDetay(y.yuzeyId);
    satir.push([k.id, y.kod, yd.mekan.ad, YUZEY_TURLERI[yd.tur], o.yerlesim[y.kod].tarama, o.yerlesim[y.kod].tekil]);
  }
  const metin = "﻿" + satir.map((s) => s.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([metin], { type: "text/csv;charset=utf-8" }));
  a.download = `${k.id}-tarama.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || el.tagName === "INPUT" || el.tagName === "SELECT") return;
  const { action, id } = el.dataset;
  if (action === "sepet-degistir") {
    kaydet((d) => {
      d.sepet = d.sepet.includes(id) ? d.sepet.filter((x) => x !== id) : [...d.sepet, id];
      return d;
    });
    ciz();
  } else if (action === "paket-sec") {
    const p = PAKETLER.find((x) => x.id === id);
    kaydet((d) => { d.sepet = [...p.yuzeyIdler]; d.taslakHafta = p.hafta; return d; }, `${p.ad} seçildi`);
    location.hash = "#/sepet";
  } else if (action === "kanit-karar") {
    kaydet((d) => kanitKarar(d, el.dataset.k, el.dataset.kn, el.dataset.onay === "1"));
    ciz();
  } else if (action === "tarama-simule") {
    ornekTaramaEkle(id);
  } else if (action === "csv") {
    csvIndir(id);
  } else if (action === "sifirla") {
    if (confirm("Tüm demo verisi (kampanyalar, fotoğraflar, taramalar) bu tarayıcıdan silinecek. Emin misiniz?")) {
      store.sifirla();
      bildir("Demo sıfırlandı");
      location.hash = "#/";
      ciz();
    }
  }
});

document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.closest("[data-form=filtre]")) {
    const f = new FormData(el.form);
    filtre = { mekan: f.get("mekan") || "", yuzey: f.get("yuzey") || "" };
    ciz();
  } else if (el.dataset.action === "kampanya-durum") {
    kaydet((d) => durumDegistir(d, el.dataset.id, el.value), "Durum güncellendi");
    ciz();
  } else if (el.dataset.action === "kanit-yukle" && el.files?.[0]) {
    try {
      const dataUrl = await fotoKucult(el.files[0]);
      const tarih = new Date().toISOString().slice(0, 16).replace("T", " ");
      kaydet((d) => kanitEkle(d, el.dataset.k, el.dataset.y, { dataUrl, tarih }), "Kanıt yüklendi, onay bekliyor");
    } catch (err) {
      bildir(err.message, "hata");
    }
    ciz();
  }
});

document.addEventListener("input", (e) => {
  const form = e.target.closest("[data-form=hesap]");
  if (form) {
    const y = yuzeyDetay(form.dataset.id);
    const f = new FormData(form);
    const g = { ...y };
    for (const [k, v] of f.entries()) g[k] = Number(v);
    const sonuc = document.getElementById("hesap-sonuc");
    try { sonuc.innerHTML = V.hesapDokumu(fiyatOner(g)); }
    catch (err) { sonuc.innerHTML = `<p class="hata">${V.esc(err.message)}</p>`; }
  }
  if (e.target.dataset.action === "hafta") {
    const h = Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 1));
    store.guncelle((d) => { d.taslakHafta = h; return d; });
    const oz = document.getElementById("sepet-ozet");
    if (oz) oz.innerHTML = V.sepetOzet(store.get(), h);
  }
});

document.addEventListener("submit", (e) => {
  const form = e.target;
  const tur = form.dataset.form;
  if (!tur) return;
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  if (tur === "talep") {
    try {
      let yeni;
      kaydet((d) => {
        const r = talepOlustur(d, { ...f, hafta: parseInt(f.hafta, 10) });
        yeni = r.kampanya;
        return r.durum;
      }, "Talep oluşturuldu");
      location.hash = `#/kampanya/${yeni.id}`;
    } catch (err) {
      sonHata = err.message;
      ciz();
    }
  } else if (tur === "mekan-fiyat") {
    const v = f.fiyat === "" ? null : Number(f.fiyat);
    kaydet((d) => {
      if (v === null || !(v > 0)) delete d.mekanFiyatlari[form.dataset.id];
      else d.mekanFiyatlari[form.dataset.id] = v;
      return d;
    }, v > 0 ? "Mekân fiyatı kaydedildi" : "Mekân fiyatı kaldırıldı, öneri kullanılacak");
    ciz();
  }
});

window.addEventListener("hashchange", () => { ciz(); window.scrollTo(0, 0); });
ciz();
