// Hash tabanlı yönlendirme: sunucu gerekmez, herhangi bir alt klasörden yayınlanabilir.

const ROTALAR = [
  [/^$/, "katalog"],
  [/^yuzey\/([\w-]+)$/, "yuzey"],
  [/^paketler$/, "paketler"],
  [/^sepet$/, "sepet"],
  [/^kampanyalar$/, "kampanyalar"],
  [/^kampanya\/([\w-]+)$/, "kampanya"],
  [/^kampanya\/([\w-]+)\/tarama$/, "tarama"],
  [/^s\/([\w-]+)$/, "qr"],
  [/^hakkinda$/, "hakkinda"],
  [/^sunum\/(mekan|marka)$/, "sunum"],
];

export function rotaCoz(hash) {
  const yol = String(hash || "").replace(/^#\/?/, "").replace(/\/$/, "");
  for (const [desen, ad] of ROTALAR) {
    const m = yol.match(desen);
    if (m) return { ad, param: m[1] ?? null };
  }
  return { ad: "bulunamadi", param: yol };
}
