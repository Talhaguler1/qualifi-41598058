// Depolama: tarayıcıda localStorage, testlerde ya da erişim yoksa bellekte.
// Sunucu yok, hesap yok. Veri yalnızca bu tarayıcıda kalır.

const ANAHTAR = "spotra-demo-v1";

export function bellekDeposu() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

export function varsayilanDepo() {
  try {
    const d = globalThis.localStorage;
    const t = "__spotra_test__";
    d.setItem(t, "1");
    d.removeItem(t);
    return d;
  } catch {
    return bellekDeposu();
  }
}

export function bosDurum() {
  return { surum: 1, sepet: [], kampanyalar: [], taramalar: [], mekanFiyatlari: {}, sayac: 0, taslakHafta: 2, sunum: null };
}

export function olusturStore(depo = varsayilanDepo()) {
  let durum = yukle();
  const dinleyiciler = new Set();

  function yukle() {
    try {
      const ham = depo.getItem(ANAHTAR);
      if (!ham) return bosDurum();
      const d = JSON.parse(ham);
      return d && d.surum === 1 ? { ...bosDurum(), ...d } : bosDurum();
    } catch {
      return bosDurum();
    }
  }

  function kaydet() {
    try {
      depo.setItem(ANAHTAR, JSON.stringify(durum));
      return true;
    } catch {
      // Kota dolabilir (fotoğraflar). Durum bellekte kalır, kullanıcı uyarılır.
      return false;
    }
  }

  return {
    get: () => durum,
    /** fn mevcut durumu alır, yeni durumu döndürür. Kayıt başarısı döner. */
    guncelle(fn) {
      durum = fn(structuredClone(durum));
      const ok = kaydet();
      dinleyiciler.forEach((d) => d(durum));
      return ok;
    },
    sifirla() {
      durum = bosDurum();
      try { depo.removeItem(ANAHTAR); } catch { /* yok say */ }
      dinleyiciler.forEach((d) => d(durum));
    },
    dinle(fn) {
      dinleyiciler.add(fn);
      return () => dinleyiciler.delete(fn);
    },
  };
}
