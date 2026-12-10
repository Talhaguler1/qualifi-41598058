/**
 * QualiFi Lab project registry. Each lab project lives in its own repo and brand
 * (Desktop/projeler/<slug>); this file only holds what the public pages and sitemaps need.
 * Keep stage labels honest: no users, revenue or partners that do not exist yet.
 */
export type LabProject = {
  slug: string;
  name: string;
  kind: string;
  tagline: string;
  stage: string;
  lang: "tr" | "en";
  /** Unlisted projects remain available at their direct URL only. */
  unlisted?: boolean;
  /** Paths under /projeler/<slug> listed in that project's own sitemap. "" is the project page. */
  paths: string[];
  colors: { bg: string; fg: string; accent: string };
};

export const LAB_PROJECTS: LabProject[] = [
  {
    slug: "spotra",
    name: "Spotra",
    kind: "B2B pazar yeri",
    tagline: "Mekânların reklama açık yüzeylerini, yerel ve ölçülebilir reklam arayan markalarla buluşturur.",
    stage: "Aşama 0: Doğrulama",
    lang: "tr",
    paths: [""],
    colors: { bg: "#FFD400", fg: "#111111", accent: "#FF3B30" },
  },
  {
    slug: "budventure",
    name: "Budventure",
    kind: "B2C uygulama",
    tagline: "Türkiye'ye gelen Erasmus ve değişim öğrencileri için otomatik bütçe ve para yönetimi.",
    stage: "Aşama 0: MVP Türkiye'ye uyarlanıyor",
    lang: "en",
    paths: ["", "/cities/istanbul", "/cities/ankara", "/cities/izmir", "/cities/eskisehir", "/cities/antalya", "/guides/imei", "/guides/residence-permit", "/guides/banking", "/guides/transport", "/partners"],
    colors: { bg: "#1c1d2d", fg: "#ffffff", accent: "#ffcc4d" },
  },
  {
    slug: "akis",
    name: "Akış",
    kind: "Araştırma",
    tagline: "Trafik dijital ikizleri üzerine araştırma: İkiz, gerçek sürücü davranışını ve emisyonu ne kadar doğru yansıtıyor?",
    stage: "Aşama 0: Araştırma sorusu ve danışman",
    lang: "tr",
    paths: [""],
    colors: { bg: "#0B1B2B", fg: "#E8EEF4", accent: "#2EE59D" },
  },
  {
    slug: "nefes",
    name: "Nefes",
    kind: "Hackathon · Çevrimdışı yapay zekâ",
    tagline: "İnternetsiz çalışan bir modelle kavşaktaki duruş-kalkıştan anlık emisyon tahmini. Görüntü cihazdan çıkmaz.",
    stage: "Hackathon başvurusu: fikir aşaması",
    lang: "tr",
    paths: [""],
    colors: { bg: "#073B4C", fg: "#E6F4FF", accent: "#06D6A0" },
  },
  {
    slug: "mis203-futbol",
    unlisted: true,
    name: "MIS203 · Anadolu Futbol Ligi",
    kind: "Ders projesi · Veritabanı",
    tagline: "MIS203 dönem projesi: 5 kişilik ekibin açık çalışma panosu, görev durumları ve yorumlar.",
    stage: "Teslim: 16 Aralık, sunum 17 Aralık",
    lang: "tr",
    paths: [""],
    colors: { bg: "#E8EBEF", fg: "#0B0B0F", accent: "#1900F7" },
  },
  {
    slug: "ozsanal-case001",
    unlisted: true,
    name: "CASE #001",
    kind: "Vaka çalışması · Ölçüm tasarımı",
    tagline: "[Sansürlendi] için: reklam gösteriminden mağaza satışına, form doldurmayan müşteri de dahil ölçülebilir yolculuk.",
    stage: "İlerleme: çerçeve ve senaryolar",
    lang: "tr",
    paths: [""],
    colors: { bg: "#1B1F3B", fg: "#F6F4EE", accent: "#FF5A36" },
  },
  {
    slug: "endgame-arena",
    name: "Endgame Arena",
    kind: "Satranç · Yayında",
    tagline: "Şah, kale ve piyon oyunsonlarını gerçek bir satranç motoruna karşı çalışarak ilerlemeni takip et.",
    stage: "Yayında: beta",
    lang: "tr",
    paths: [""],
    colors: { bg: "#0e1220", fg: "#e2e8f0", accent: "#cdbcf5" },
  },
];

export const LISTED_LAB_PROJECTS = LAB_PROJECTS.filter((project) => !project.unlisted);

export function labProject(slug: string): LabProject {
  const p = LAB_PROJECTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown lab project: ${slug}`);
  return p;
}

export function urlsetXml(origin: string, paths: string[]): string {
  const urls = paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Sitemaps referenced from the /sitemap.xml index: QualiFi itself, the lab hub, then one per project. */
export function sitemapIndexXml(origin: string): string {
  const maps = ["/sitemap-qualifi.xml", "/projeler/sitemap.xml", ...LISTED_LAB_PROJECTS.map((p) => `/projeler/${p.slug}/sitemap.xml`)];
  const items = maps.map((m) => `  <sitemap><loc>${origin}${m}</loc></sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

export function projectSitemapXml(origin: string, slug: string): string {
  const project = labProject(slug);
  return urlsetXml(origin, project.unlisted ? [] : project.paths.map((p) => `/projeler/${slug}${p}`));
}

export function xmlResponse(body: string): Response {
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
