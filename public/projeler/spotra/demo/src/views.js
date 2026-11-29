// Ekranlar: durumdan HTML üretir. Kullanıcı girdisi her zaman esc() ile kaçırılır.
import { MEKANLAR, YUZEYLER, PAKETLER, MEKAN_TURLERI, YUZEY_TURLERI, yuzeyDetay } from "./data.js?v=145e2b1";
import { fiyatOner, haftalikMekanFiyati, kampanyaTutari, baskiTahmini, BASKI, tl, AYAR } from "./pricing.js?v=145e2b1";
import { DURUMLAR, odemeSerbest, taramaOzeti, koduBul } from "./kampanya.js?v=145e2b1";

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const ornekEtiketi = `<span class="etiket-ornek" title="Bu veri uydurma örnektir, gerçek işletme değildir">ÖRNEK</span>`;

function yuzeyIle(durum, id) {
  const y = yuzeyDetay(id);
  if (!y) return null;
  const mf = durum.mekanFiyatlari[id];
  return typeof mf === "number" ? { ...y, mekanFiyatTl: mf } : y;
}

function yuzeyKarti(durum, y) {
  const d = yuzeyIle(durum, y.id);
  const sepette = durum.sepet.includes(y.id);
  return `
  <article class="kart">
    <a class="kart-link" href="#/yuzey/${esc(y.id)}">
      ${yuzeyGorseli(y.tur)}
      <div class="kart-govde">
        <p class="kart-ust">${esc(MEKAN_TURLERI[d.mekan.tur])} · ${esc(d.mekan.semt)} ${ornekEtiketi}</p>
        <h3>${esc(YUZEY_TURLERI[y.tur])}</h3>
        <p class="kart-alt">${esc(d.mekan.ad)} · ${y.adet} adet</p>
        <p class="fiyat">${tl(haftalikMekanFiyati(d))}<small> / hafta</small></p>
      </div>
    </a>
    <button class="btn ${sepette ? "btn-ikincil" : ""}" data-action="sepet-degistir" data-id="${esc(y.id)}">
      ${sepette ? "Seçildi ✓" : "Kampanyaya ekle"}
    </button>
  </article>`;
}

// Fotoğraf yerine yüzey türünü gösteren basit çizim (örnek veride gerçek fotoğraf yok).
export function yuzeyGorseli(tur) {
  const sekiller = {
    tuvalet: `<rect x="70" y="10" width="60" height="100" fill="#EDEBE6" stroke="#111" stroke-width="3"/><rect x="85" y="30" width="30" height="40" fill="#FFD400" stroke="#111" stroke-width="2"/><circle cx="122" cy="62" r="3" fill="#111"/>`,
    ayna: `<rect x="65" y="15" width="70" height="80" rx="35" fill="#EDEBE6" stroke="#111" stroke-width="3"/><rect x="108" y="60" width="22" height="28" fill="#FFD400" stroke="#111" stroke-width="2"/>`,
    masa: `<rect x="40" y="80" width="120" height="8" fill="#111"/><path d="M85 80 L95 40 L115 40 L125 80 Z" fill="#FFD400" stroke="#111" stroke-width="2"/>`,
    altlik: `<ellipse cx="100" cy="85" rx="45" ry="12" fill="#FFD400" stroke="#111" stroke-width="2"/><rect x="82" y="35" width="36" height="48" rx="4" fill="#EDEBE6" stroke="#111" stroke-width="2"/>`,
    asansor: `<rect x="60" y="10" width="80" height="100" fill="#EDEBE6" stroke="#111" stroke-width="3"/><line x1="100" y1="10" x2="100" y2="110" stroke="#111" stroke-width="2"/><rect x="108" y="30" width="24" height="34" fill="#FFD400" stroke="#111" stroke-width="2"/>`,
    soyunma: `<rect x="50" y="15" width="30" height="90" fill="#EDEBE6" stroke="#111" stroke-width="2"/><rect x="85" y="15" width="30" height="90" fill="#EDEBE6" stroke="#111" stroke-width="2"/><rect x="120" y="15" width="30" height="90" fill="#FFD400" stroke="#111" stroke-width="2"/>`,
    tezgah: `<rect x="30" y="60" width="140" height="40" fill="#EDEBE6" stroke="#111" stroke-width="3"/><rect x="80" y="20" width="40" height="38" fill="#FFD400" stroke="#111" stroke-width="2"/>`,
  };
  return `<svg class="gorsel" viewBox="0 0 200 120" role="img" aria-label="${esc(YUZEY_TURLERI[tur] || "yüzey")} çizimi">
    <rect width="200" height="120" fill="#FFFFFF"/>${sekiller[tur] || ""}</svg>`;
}

export function katalog(durum, filtre = {}) {
  const liste = YUZEYLER.filter((y) => {
    const m = MEKANLAR.find((x) => x.id === y.mekanId);
    return (!filtre.mekan || m.tur === filtre.mekan) && (!filtre.yuzey || y.tur === filtre.yuzey);
  });
  const secenek = (sozluk, secili) =>
    Object.entries(sozluk).map(([k, v]) => `<option value="${k}" ${secili === k ? "selected" : ""}>${esc(v)}</option>`).join("");
  return `
  <section class="hero">
    <h1>KAMPÜSÜN BOŞ YÜZEYLERİ,<br/>MARKANIN YENİ MECRASI.</h1>
    <p>Kampüs çevresindeki mekânlarda tuvalet kapısı, masa, ayna, altlık. Her yerleşimin ayrı QR kodu var, fotoğraf kanıtı gelmeden ödeme yok.</p>
  </section>
  ${durum.sunum ? "" : sunumDugmeleri()}
  <div id="harita" class="harita" aria-label="Kampüs çevresi haritası"></div>
  <p class="dipnot">Harita konumları örnektir. Merkez noktası yaklaşıktır.</p>
  <form class="filtre" data-form="filtre">
    <label>Mekân türü<select name="mekan"><option value="">Hepsi</option>${secenek(MEKAN_TURLERI, filtre.mekan)}</select></label>
    <label>Yüzey<select name="yuzey"><option value="">Hepsi</option>${secenek(YUZEY_TURLERI, filtre.yuzey)}</select></label>
  </form>
  <p class="sayac">${liste.length} yüzey</p>
  <div class="izgara">${liste.map((y) => yuzeyKarti(durum, y)).join("") || "<p>Bu filtrede yüzey yok.</p>"}</div>`;
}

export function yuzeySayfasi(durum, id) {
  const y = yuzeyIle(durum, id);
  if (!y) return bulunamadi();
  const f = fiyatOner(y);
  const sepette = durum.sepet.includes(id);
  const mf = durum.mekanFiyatlari[id];
  const alan = ((y.genislikCm * y.yukseklikCm) / 10000).toFixed(3);
  return `
  <a class="geri" href="#/">← Katalog</a>
  <div class="detay">
    <div>${yuzeyGorseli(y.tur)}</div>
    <div>
      <p class="kart-ust">${esc(MEKAN_TURLERI[y.mekan.tur])} · ${esc(y.mekan.semt)} ${ornekEtiketi}</p>
      <h1>${esc(YUZEY_TURLERI[y.tur])}</h1>
      <p>${esc(y.mekan.ad)} · Kitle: ${esc(y.mekan.kitle.join(", "))}</p>
      <dl class="ozellik">
        <dt>Adet</dt><dd>${y.adet}</dd>
        <dt>Ölçü</dt><dd>${y.genislikCm} × ${y.yukseklikCm} cm (${alan} m²)</dd>
        <dt>Görünürlük</dt><dd>${y.gorunurluk}</dd>
        <dt>Bekleme</dt><dd>${y.beklemeSn} sn</dd>
      </dl>
    </div>
  </div>

  <section class="kutu">
    <h2>FİYAT ÖNERİSİ</h2>
    <p class="dipnot">Formül: fiyat/formul.md. Girdileri değiştirip öneriyi canlı görebilirsiniz. Son söz mekânındır.</p>
    <form class="hesap" data-form="hesap" data-id="${esc(id)}">
      ${girdi("gunlukZiyaretci", "Günlük ziyaretçi (Z)", y.gunlukZiyaretci, 1, 0)}
      ${girdi("acikGun", "Haftada açık gün (A)", y.acikGun, 1, 0, 7)}
      ${girdi("erisimOrani", "Erişim oranı (E)", y.erisimOrani, 0.05, 0, 1)}
      ${girdi("beklemeSn", "Bekleme, sn", y.beklemeSn, 5, 0)}
      ${girdi("gorunurluk", "Görünürlük (V)", y.gorunurluk, 0.1, 0.2, 1)}
    </form>
    <div id="hesap-sonuc">${hesapDokumu(f)}</div>
    <form class="mekan-fiyat" data-form="mekan-fiyat" data-id="${esc(id)}">
      <label>Mekânın onayladığı haftalık fiyat (TL)
        <input name="fiyat" type="number" min="0" step="1" value="${typeof mf === "number" ? mf : ""}" placeholder="${f.oneriTl}"/>
      </label>
      <button class="btn btn-ikincil" type="submit">Kaydet</button>
    </form>
  </section>
  <button class="btn btn-buyuk ${sepette ? "btn-ikincil" : ""}" data-action="sepet-degistir" data-id="${esc(id)}">
    ${sepette ? "Kampanyadan çıkar" : "Kampanyaya ekle"}
  </button>`;
}

function girdi(ad, etiket, deger, adim, min, max) {
  return `<label>${esc(etiket)}<input name="${ad}" type="number" step="${adim}" min="${min}" ${max !== undefined ? `max="${max}"` : ""} value="${deger}" inputmode="decimal"/></label>`;
}

export function hesapDokumu(f) {
  return `
  <table class="dokum">
    <tr><td>Haftalık ağırlıklı gösterim (G)</td><td>${f.gosterim.toLocaleString("tr-TR")}</td></tr>
    <tr><td>Bekleme katsayısı (D)</td><td>${f.bekleme}</td></tr>
    <tr><td>CPM = ${AYAR.metaCpmTl} TL × prim ${AYAR.fizikselPrim} × kitle × semt</td><td>${tl(f.cpm)}</td></tr>
    <tr class="vurgu"><td>Önerilen haftalık fiyat</td><td>${tl(f.oneriTl)}</td></tr>
  </table>
  <p class="dipnot">Meta CPM'i (28 TL) doğrulanmamış bir kaynaktan gelir. Görüşmelerle kalibre edilecek.</p>`;
}

export function paketler(durum) {
  return `
  <h1>PAKETLER</h1>
  <p>Tek tek seçmek yerine hazır paket. Tutarlar örnek mekânların fiyatlarından hesaplanır.</p>
  <div class="izgara">${PAKETLER.map((p) => {
    const yz = p.yuzeyIdler.map((id) => yuzeyIle(durum, id));
    const t = kampanyaTutari(yz, p.hafta);
    const mekanSay = new Set(yz.map((y) => y.mekanId)).size;
    return `<article class="kart paket">
      <div class="kart-govde">
        <p class="kart-ust">${mekanSay} mekân · ${yz.length} yüzey · ${p.hafta} hafta ${ornekEtiketi}</p>
        <h3>${esc(p.ad)}</h3>
        <p>${esc(p.aciklama)}</p>
        <ul class="kucuk">${yz.map((y) => `<li>${esc(y.mekan.ad)}: ${esc(YUZEY_TURLERI[y.tur])}</li>`).join("")}</ul>
        <p class="fiyat">${tl(t.alanToplam)}<small> alan bedeli</small></p>
        <p class="dipnot">Mekân payı ${tl(t.mekanToplam)} + hizmet bedeli ${tl(t.hizmetBedeli)}. Baskı ayrı.</p>
      </div>
      <button class="btn" data-action="paket-sec" data-id="${esc(p.id)}">Bu paketi seç</button>
    </article>`;
  }).join("")}</div>`;
}

export function sepet(durum, hata = "") {
  const yz = durum.sepet.map((id) => yuzeyIle(durum, id)).filter(Boolean);
  if (!yz.length) {
    return `<h1>KAMPANYA TALEBİ</h1><p>Henüz yüzey seçmediniz.</p>
      <p><a class="btn" href="#/">Kataloğa git</a> <a class="btn btn-ikincil" href="#/paketler">Paketlere bak</a></p>`;
  }
  const hafta = durum.taslakHafta || 2;
  return `
  <h1>KAMPANYA TALEBİ</h1>
  <div id="sepet-ozet">${sepetOzet(durum, hafta)}</div>
  ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ""}
  <form class="form" data-form="talep">
    <label>Reklamveren adı<input name="reklamveren" required maxlength="80" autocomplete="organization"/></label>
    <label>Kategori<input name="kategori" maxlength="60" placeholder="ör. kafe, kurs, etkinlik"/></label>
    <label>Hedef sayfa (QR taranınca açılacak)<input name="hedefUrl" type="url" inputmode="url" placeholder="https://"/></label>
    <label>Başlangıç<input name="baslangic" type="date"/></label>
    <label>Süre (hafta)<input name="hafta" type="number" min="1" max="12" value="${hafta}" data-action="hafta"/></label>
    <p class="dipnot">Alkol, tütün, bahis/kumar ve siyasi içerik kabul edilmez.</p>
    <button class="btn btn-buyuk" type="submit">Talebi gönder</button>
  </form>`;
}

export function sepetOzet(durum, hafta) {
  const yz = durum.sepet.map((id) => yuzeyIle(durum, id)).filter(Boolean);
  const t = kampanyaTutari(yz, hafta);
  return `
  <table class="dokum">
    ${yz.map((y) => `<tr><td>${esc(y.mekan.ad)} · ${esc(YUZEY_TURLERI[y.tur])} <button class="link" data-action="sepet-degistir" data-id="${esc(y.id)}" aria-label="Çıkar">✕</button></td><td>${tl(haftalikMekanFiyati(y))}/hf</td></tr>`).join("")}
    <tr><td>Mekân payı (${hafta} hafta)</td><td>${tl(t.mekanToplam)}</td></tr>
    <tr><td>Hizmet bedeli (%${Math.round(AYAR.hizmetBedeliOrani * 100)})</td><td>${tl(t.hizmetBedeli)}</td></tr>
    <tr class="vurgu"><td>Alan bedeli toplamı</td><td>${tl(t.alanToplam)}</td></tr>
    ${baskiSatiri(yz)}
    <tr><td>Belediye ilan-reklam vergisi</td><td>Uzman görüşüyle netleşecek</td></tr>
  </table>
  <p class="dipnot">KDV hariç. Ödeme, her yerleşimin fotoğraf kanıtı onaylandıktan sonra mekâna geçer.</p>`;
}

function baskiSatiri(yz) {
  const b = baskiTahmini(yz);
  const eksik = b.eksik.length ? ` + ${b.eksik.length} yüzey teklif edilecek (altlık fiyatı yok)` : "";
  return `<tr><td>Baskı (tahmini, maliyet + %${Math.round((BASKI.marj - 1) * 100)})<br/><small>Çevrimiçi matbaa fiyatlarından (fiyat/baski.csv), teyit edilmedi. Montaj ve söküm pilotta bizde${esc(eksik)}</small></td><td>${b.maliyet || !b.eksik.length ? tl(b.reklamverenFiyati) : "Teklif edilecek"}</td></tr>`;
}

export function sunumDugmeleri() {
  return `<div class="sunum-basla" role="group" aria-label="Sunum modu">
    <span>Sunum modu:</span>
    <button class="btn btn-ikincil" data-action="sunum-baslat" data-iz="mekan">Mekâna göster</button>
    <button class="btn btn-ikincil" data-action="sunum-baslat" data-iz="marka">Markaya göster</button>
  </div>`;
}

/** Sunum rehberi paneli. b: sunumAdimi() sonucu. */
export function rehberPaneli(b, kucuk = false) {
  if (!b) return "";
  return `
  <div class="rehber-ust">
    <span><strong>SUNUM</strong> · ${esc(b.izAdi)} · ${b.i + 1}/${b.toplam}</span>
    <span>
      <button class="link" data-action="sunum-kucult" aria-expanded="${!kucuk}">${kucuk ? "Aç" : "Küçült"}</button>
      <button class="link" data-action="sunum-kapat" aria-label="Sunumu kapat">✕</button>
    </span>
  </div>
  ${kucuk ? "" : `<div class="rehber-govde"><h2>${esc(b.adim.baslik)}</h2><p>${esc(b.adim.metin)}</p></div>`}
  <div class="rehber-alt">
    <button class="btn btn-ikincil" data-action="sunum-geri" ${b.ilk ? "disabled" : ""}>← Geri</button>
    <span class="rehber-nokta" aria-hidden="true">${Array.from({ length: b.toplam }, (_, j) => `<i class="${j === b.i ? "aktif" : ""}"></i>`).join("")}</span>
    <button class="btn" data-action="sunum-ileri">${b.son ? "Bitir" : "İleri →"}</button>
  </div>`;
}

export function kampanyalar(durum) {
  if (!durum.kampanyalar.length) {
    return `<h1>KAMPANYALAR</h1><p>Henüz kampanya yok. Katalogdan yüzey seçip talep oluşturun.</p><a class="btn" href="#/">Kataloğa git</a>`;
  }
  return `<h1>KAMPANYALAR</h1>
  <div class="liste">${durum.kampanyalar.map((k) => {
    const o = taramaOzeti(durum, k);
    const kanitli = k.yerlesimler.filter(odemeSerbest).length;
    return `<a class="satir" href="#/kampanya/${esc(k.id)}">
      <strong>${esc(k.id)} · ${esc(k.reklamveren)}</strong>
      <span>${esc(DURUMLAR[k.durum])} · ${k.yerlesimler.length} yerleşim · ${k.hafta} hafta</span>
      <span>Kanıt onaylı: ${kanitli}/${k.yerlesimler.length} · Tarama: ${o.toplam}</span>
    </a>`;
  }).join("")}</div>`;
}

export function kampanyaSayfasi(durum, id, qrSvg) {
  const k = durum.kampanyalar.find((x) => x.id === id);
  if (!k) return bulunamadi();
  const durumSecenek = Object.entries(DURUMLAR).map(([d, ad]) => `<option value="${d}" ${k.durum === d ? "selected" : ""}>${esc(ad)}</option>`).join("");
  return `
  <a class="geri" href="#/kampanyalar">← Kampanyalar</a>
  <h1>${esc(k.id)} · ${esc(k.reklamveren)}</h1>
  <p>${esc(k.kategori || "Kategori yok")} · Başlangıç ${esc(k.baslangic)} · ${k.hafta} hafta · Alan bedeli ${tl(k.tutar.alanToplam)}</p>
  <div class="arac">
    <label>Durum <select data-action="kampanya-durum" data-id="${esc(k.id)}">${durumSecenek}</select></label>
    <a class="btn" href="#/kampanya/${esc(k.id)}/tarama">QR tarama paneli</a>
  </div>
  <h2>YERLEŞİMLER VE KANIT</h2>
  <p class="dipnot">Mekân, montaj günü ve haftada bir telefonla tarihli fotoğraf yükler. Onaylı kanıtı olmayan yerleşim için ödeme serbest kalmaz.</p>
  <div class="liste">${k.yerlesimler.map((y) => {
    const d = yuzeyDetay(y.yuzeyId);
    const serbest = odemeSerbest(y);
    return `<article class="yerlesim">
      <div class="qr">${qrSvg(y.kisaLink)}<code>${esc(y.kod)}</code>
        <a class="link" href="${esc(y.kisaLink)}">Bu cihazda tara (demo)</a></div>
      <div>
        <h3>${esc(d.mekan.ad)} · ${esc(YUZEY_TURLERI[d.tur])}</h3>
        <p class="${serbest ? "ok" : "bekliyor"}">${serbest ? "Ödeme serbest: onaylı kanıt var" : "Ödeme bekliyor: onaylı kanıt yok"}</p>
        <div class="kanitlar">${y.kanitlar.map((kn) => `
          <figure class="kanit">
            <img src="${esc(kn.dataUrl)}" alt="Kanıt fotoğrafı ${esc(kn.tarih)}"/>
            <figcaption>${esc(kn.tarih)} · ${kn.onay === null ? "İnceleniyor" : kn.onay ? "Onaylandı" : "Reddedildi"}
              ${kn.onay === null ? `<button class="link" data-action="kanit-karar" data-k="${esc(k.id)}" data-kn="${esc(kn.id)}" data-onay="1">Onayla</button>
              <button class="link" data-action="kanit-karar" data-k="${esc(k.id)}" data-kn="${esc(kn.id)}" data-onay="0">Reddet</button>` : ""}
            </figcaption>
          </figure>`).join("")}</div>
        <label class="btn btn-ikincil dosya">Kanıt fotoğrafı yükle
          <input type="file" accept="image/*" capture="environment" data-action="kanit-yukle" data-k="${esc(k.id)}" data-y="${esc(y.yuzeyId)}"/>
        </label>
      </div>
    </article>`;
  }).join("")}</div>`;
}

export function taramaPaneli(durum, id) {
  const k = durum.kampanyalar.find((x) => x.id === id);
  if (!k) return bulunamadi();
  const o = taramaOzeti(durum, k);
  const gunler = Object.entries(o.gun).sort(([a], [b]) => a.localeCompare(b));
  const enCok = Math.max(1, ...gunler.map(([, v]) => v));
  const satirlar = k.yerlesimler.map((y) => {
    const d = yuzeyDetay(y.yuzeyId);
    const s = o.yerlesim[y.kod];
    const haftalikErisim = Math.round(d.gunlukZiyaretci * d.acikGun * d.erisimOrani);
    return { y, d, s, oran: haftalikErisim ? (s.tekil / (haftalikErisim * k.hafta)) * 1000 : 0 };
  }).sort((a, b) => b.s.tarama - a.s.tarama);
  return `
  <a class="geri" href="#/kampanya/${esc(k.id)}">← ${esc(k.id)}</a>
  <h1>QR TARAMA PANELİ</h1>
  <p>${esc(k.reklamveren)} · ${k.yerlesimler.length} yerleşim</p>
  <div class="metrikler">
    <div><strong>${o.toplam}</strong><span>tarama</span></div>
    <div><strong>${o.tekil}</strong><span>tekil tarayan (gün bazında)</span></div>
    <div><strong>${o.toplam ? tl(k.tutar.alanToplam / o.toplam) : "–"}</strong><span>tarama başına alan bedeli</span></div>
  </div>
  <div class="arac">
    <button class="btn btn-ikincil" data-action="tarama-simule" data-id="${esc(k.id)}">Örnek tarama ekle (demo)</button>
  </div>
  <p class="dipnot">"Örnek tarama ekle" uydurma tarama üretir, yalnızca paneli göstermek içindir. Gerçekte sayım yönlendirme sunucusundan gelir. IP saklanmaz, çerez yok (operasyon/qr-akisi.md).</p>
  <h2>GÜNLÜK</h2>
  ${gunler.length ? `<div class="grafik" role="img" aria-label="Günlük tarama grafiği">${gunler.map(([g, v]) =>
    `<div class="cubuk" style="--h:${(v / enCok) * 100}%"><span>${v}</span><small>${esc(g.slice(5))}</small></div>`).join("")}</div>` : "<p>Henüz tarama yok.</p>"}
  <h2>MEKÂN KIRILIMI</h2>
  <div class="tablo-kap"><table class="dokum">
    <tr><th>Yerleşim</th><th>Tarama</th><th>Tekil</th><th>1.000 kişide*</th></tr>
    ${satirlar.map(({ y, d, s, oran }) => `<tr><td>${esc(d.mekan.ad)}<br/><small>${esc(YUZEY_TURLERI[d.tur])} · ${esc(y.kod)}</small></td><td>${s.tarama}</td><td>${s.tekil}</td><td>${oran.toFixed(1)}</td></tr>`).join("")}
  </table></div>
  <p class="dipnot">* Tekil tarayan / tahmini erişim (ziyaretçi × gün × erişim oranı × hafta). Erişim bir tahmindir, ölçüm değildir.</p>
  <button class="btn btn-ikincil" data-action="csv" data-id="${esc(k.id)}">CSV indir</button>`;
}

export function qrSayfasi(durum, kodKucuk) {
  const bulunan = koduBul(durum, kodKucuk);
  if (!bulunan) return `<h1>KOD BULUNAMADI</h1><p>Bu QR kodu bir kampanyaya ait değil ya da kampanya silinmiş.</p>`;
  const { kampanya, yerlesim } = bulunan;
  if (kampanya.durum === "bitti") return `<h1>KAMPANYA BİTTİ</h1><p>Bu reklamın kampanyası sona erdi.</p>`;
  const hedef = kampanya.hedefUrl;
  return `
  <h1>TARAMA KAYDEDİLDİ</h1>
  <p>Demo: Gerçek kullanımda ziyaretçi bu ekranı görmez, doğrudan reklamverenin sayfasına yönlendirilir.</p>
  <dl class="ozellik"><dt>Kod</dt><dd><code>${esc(yerlesim.kod)}</code></dd><dt>Kampanya</dt><dd>${esc(kampanya.reklamveren)}</dd></dl>
  ${hedef ? `<a class="btn" href="${esc(hedef)}" target="_blank" rel="noopener noreferrer">Hedef sayfayı aç</a>` : "<p>Hedef sayfa girilmemiş.</p>"}
  <a class="btn btn-ikincil" href="#/kampanya/${esc(kampanya.id)}/tarama">Paneli gör</a>`;
}

export function hakkinda() {
  return `
  <h1>BU DEMO HAKKINDA</h1>
  <p>Spotra'nın Aşama 1 MVP'sinin tıklanabilir taslağıdır. Mekân ve reklamveren görüşmelerinde akışı göstermek için yapıldı.</p>
  <ul>
    <li><strong>Tüm mekânlar ve sayılar örnektir.</strong> Gerçek işletme adı kullanılmamıştır.</li>
    <li>Sunucu ve hesap yoktur. Seçimleriniz, kampanyalarınız ve fotoğraflarınız yalnızca bu tarayıcıda (localStorage) durur.</li>
    <li>Fiyat önerisi fiyat/formul.md v1 formülüyle hesaplanır ve henüz sahada kalibre edilmemiştir.</li>
    <li>Ödeme, emanet ve gerçek QR yönlendirme sunucusu bu demoda yoktur.</li>
  </ul>
  <h2>SUNUM MODU</h2>
  <p>Görüşmede demoyu adım adım göstermek için. Altta bir rehber açılır; gerekli örnek kampanya ve taramalar kendiliğinden oluşturulur. Klavyede ← → ile de ilerlenir.</p>
  ${sunumDugmeleri()}
  <p class="dipnot">Doğrudan bağlantı: <code>#/sunum/mekan</code> ya da <code>#/sunum/marka</code></p>
  <h2>VERİ</h2>
  <button class="btn btn-tehlike" data-action="sifirla">Demo verisini sıfırla</button>`;
}

export function bulunamadi() {
  return `<h1>SAYFA YOK</h1><p><a href="#/">Kataloğa dön</a></p>`;
}
