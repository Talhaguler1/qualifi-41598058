import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { EndgameArenaLogo } from "@/components/projeler/logos";

const TITLE = "Endgame Arena | Satranç oyunsonu antrenmanı";
const DESC = "Endgame Arena, şah, kale ve piyon oyunsonlarını gerçek bir satranç motoruna karşı çalışıp ilerlemeyi takip etmeyi sağlayan, yayında bir QualiFi Lab projesi.";
const APP = "https://endgame-arena-seven.vercel.app";
const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Endgame%20Arena";

const theme: ProjectTheme = {
  bg: "#0b0f1a",
  fg: "#e2e8f0",
  muted: "#94a3b8",
  surface: "#141a27",
  accent: "#f0b429",
  accentFg: "#1a1405",
  ink: "#cdbcf5",
  border: "#263045",
  display: "'Schibsted Grotesk Variable', system-ui, sans-serif",
  body: "'Onest Variable', system-ui, sans-serif",
};

export const Route = createFileRoute("/projeler/endgame-arena/")({
  head: () => projectHead(TITLE, DESC),
  component: () => (
    <ProjectPage
      theme={theme}
      content={{
        lang: "tr",
        logo: <EndgameArenaLogo className="h-9 sm:h-11" />,
        kind: "Satranç · Eğitim",
        stage: "Yayında: beta",
        title: "Oyunsonlarını gerçek bir motora karşı çalış.",
        lead: "Endgame Arena, şah, kale ve piyon oyunsonlarını gerçek bir satranç motoruna karşı oynayarak öğrenmek için geliştirildi. Hesap açınca ilerlemen kaydedilir ve sana göre seçilen pozisyonlarla düzenli çalışabilirsin.",
        demo: { label: "Uygulamayı aç", href: APP, note: "Uygulama ayrı bir adreste yayında. Arayüz İngilizce, Türkçe seçeneği de var." },
        links: {
          title: "Uygulamada neler var",
          items: [
            { label: "Ana sayfa", href: APP, text: "Uygulamanın tanıtımı ve hesap açma." },
            { label: "Makineye karşı oyna", href: `${APP}/play`, text: "Seçilen oyunsonu pozisyonlarını motora karşı oyna." },
            { label: "Bulmacalar", href: `${APP}/puzzles`, text: "Oyunsonu bulmacaları. Hesapla açılır." },
            { label: "Metodoloji", href: `${APP}/methodology`, text: "Pozisyonların nasıl seçildiği ve değerlendirmenin nasıl yapıldığı." },
          ],
        },
        problemTitle: "Neden oyunsonu",
        problem: [
          "Oyunsonları, kazanılmış oyunların en sık kaçtığı yer. Teorisi bilinen pozisyonlar bile pratikte yanlış oynanıyor.",
          "Kitaptan okumak, bir pozisyonu karşı tarafın en iyi savunmasına karşı gerçekten kazanabilmekle aynı şey değil.",
          "Düzenli ve ölçülebilir pratik olmadan gelişimi görmek zor.",
        ],
        stepsTitle: "Nasıl çalışıyor",
        steps: [
          { title: "Pozisyonu seç", text: "Şah ve piyon, kale ve piyon oyunsonlarından bir pozisyon al ya da sana göre seçilen bir pozisyonla başla." },
          { title: "Motora karşı oyna", text: "Gerçek bir satranç motoru en iyi savunmayı yapar. Hamlelerinin kalitesi tahtada işaretlenir." },
          { title: "İlerlemeni gör", text: "Hesabınla oynadığın oyunlar kaydedilir, istatistiklerinle aradaki farkın kapandığını takip edersin." },
        ],
        sidesTitle: "Kimler için",
        sides: [
          { title: "Kulüp ve turnuva oyuncuları", points: ["Oyunsonu tekniğini sağlamlaştırmak isteyenler", "Düzenli, kısa çalışma seansları", "Hamle kalitesi geri bildirimi"] },
          { title: "Antrenörler ve okullar (sonraki adım)", points: ["Öğrencilere pozisyon seti verme", "İlerlemeyi birlikte izleme", "Henüz geliştirme aşamasında"] },
        ],
        differenceTitle: "Neyi farklı yapıyor",
        difference: [
          { title: "Gerçek motor", text: "Pozisyonlar ezber bir cevap anahtarına değil, oynayan bir motora karşı çalışılır." },
          { title: "Odaklı içerik", text: "Geniş bir açılış kütüphanesi yerine yalnızca şah, kale ve piyon oyunsonlarına odaklanır." },
          { title: "Hamle kalitesi", text: "Her hamle için kalite işareti (!!, !, ?, ??) tahtada gösterilir." },
          { title: "İlerleme takibi", text: "Oyunlar kaydedilir, gelişim zaman içinde izlenir." },
        ],
        roadmapTitle: "Yol haritası",
        roadmap: [
          { phase: "Bugün", title: "Beta yayında", text: "Oyna, bulmacalar, hesap ve ilerleme.", current: true },
          { phase: "Sonraki", title: "Daha fazla oyunsonu", text: "Yeni pozisyon setleri ve zorluk seviyeleri." },
          { phase: "Sonraki", title: "Antrenör araçları", text: "Öğrenci grupları ve ödev setleri." },
          { phase: "Sonra", title: "Gelir modeli", text: "Premium içerik ya da kulüp lisansı, kullanıcı geri bildirimine göre." },
        ],
        cta: { title: "Bir oyun dene", text: "Uygulamayı aç, bir oyunsonu pozisyonu seç ve motora karşı oyna. Geri bildirimini de bekliyoruz.", label: "Geri bildirim gönder", href: MAIL },
      }}
    />
  ),
});
