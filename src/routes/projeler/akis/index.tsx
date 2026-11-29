import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { AkisLogo } from "@/components/projeler/logos";

const TITLE = "Akış | Sürücü davranışını öğrenen trafik ikizi";
const DESC = "Akış, gerçek sürücü davranışından öğrenen bir trafik simülasyonuyla yol değişikliklerinin emisyon ve süre etkisini önceden göstermeyi hedefleyen bir QualiFi Lab projesi.";
const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Ak%C4%B1%C5%9F";

const theme: ProjectTheme = {
  bg: "#0B1B2B",
  fg: "#E8EEF4",
  muted: "#a9b8c7",
  surface: "#102539",
  accent: "#2EE59D",
  accentFg: "#062014",
  ink: "#2EE59D",
  border: "#1f3a54",
  display: "'Onest Variable', system-ui, sans-serif",
  body: "'Onest Variable', system-ui, sans-serif",
};

export const Route = createFileRoute("/projeler/akis/")({
  head: () => projectHead(TITLE, DESC),
  component: () => (
    <ProjectPage
      theme={theme}
      content={{
        lang: "tr",
        logo: <AkisLogo className="h-9 sm:h-11" />,
        kind: "Derin teknoloji · Sürdürülebilirlik",
        stage: "Aşama 0: Araştırma",
        title: "Yolu değiştirmeden önce sonucunu görün.",
        lead: "Akış, trafikteki gerçek hızlanma ve fren davranışını yol geometrisiyle birlikte öğrenip şehrin davranışsal bir ikizini kurmayı hedefliyor. Belediyeler bir yol eklemenin, kaldırmanın ya da sinyal planını değiştirmenin emisyon, süre ve güvenlik etkisini önceden görebilecek.",
        problemTitle: "Sorun",
        problem: [
          "Yol ve kavşak kararları yıllarca sürecek sonuçlar doğuruyor. Etkisi ise çoğu zaman uygulandıktan sonra görülüyor.",
          "Mevcut simülasyonlarda sürücü davranışı genel modellerle ve elle ayarlanan parametrelerle temsil ediliyor. Yerel sürüş alışkanlıkları kaybolabiliyor.",
          "Emisyon çoğunlukla ortalama hızdan hesaplanıyor. Oysa ani fren ve kalkışlar yakıt tüketimini ve emisyonu belirgin şekilde değiştiriyor.",
        ],
        stepsTitle: "Nasıl çalışacak",
        steps: [
          { title: "Gözlem", text: "Kavşak ve koridorlardaki araç hareketleri cihaz üzerinde işlenir. Plaka ve yüz saklanmaz, yalnızca anonim yörüngeler çıkar." },
          { title: "Öğrenme", text: "Yörüngelerden yerel sürücü davranışı öğrenilir ve her yol tipi için bir sürücü popülasyonu oluşturulur." },
          { title: "Senaryo", text: "Harita üzerinde değişiklik yapılır. İkiz emisyon, seyahat süresi, duruş sayısı ve ani fren olaylarını karşılaştırır." },
        ],
        sidesTitle: "Kimler için",
        sides: [
          { title: "Belediyeler", points: ["Ulaşım planlama ve sürdürülebilir hareketlilik birimleri", "Yatırım kararından önce senaryo karşılaştırması", "Emisyon hedefleri için ölçülebilir girdi"] },
          { title: "Planlama ekipleri", points: ["Ulaşım danışmanlık firmaları", "Büyük yapı projelerinde trafik etki değerlendirmesi", "Araştırma ve üniversite ortaklıkları"] },
        ],
        differenceTitle: "Neyi farklı yapmayı hedefliyoruz",
        difference: [
          { title: "Öğrenilmiş sürücüler", text: "Davranış genel bir formülden değil, o şehrin gerçek verisinden öğrenilir." },
          { title: "Saniyelik emisyon", text: "Emisyon ortalama hızdan değil, her aracın saniyelik hız ve ivmesinden hesaplanır." },
          { title: "Canlı ikiz", text: "Model tek seferlik bir çalışma değil, yeni veriyle güncellenmeye devam eder." },
          { title: "Gizlilik baştan", text: "Görüntü kaynağında işlenir. Merkeze yalnızca anonim hareket verisi gelir." },
        ],
        roadmapTitle: "Yol haritası",
        roadmap: [
          { phase: "Aşama 0", title: "Araştırma ve kanıt", text: "Literatür, rakipler ve açık veriyle ilk karşılaştırma deneyi.", current: true },
          { phase: "Aşama 1", title: "Yerel veri", text: "İzinli bir kavşakta gözlem, yerel kalibrasyon ve ilk senaryo demosu." },
          { phase: "Aşama 2", title: "Pilot", text: "Bir ilçe belediyesiyle pilot çalışma ve senaryo paneli." },
          { phase: "Aşama 3", title: "Ürün", text: "Koridor ve şehir ölçeği, yıllık ikiz lisansı." },
        ],
        cta: { title: "Araştırma ve pilot ortakları arıyoruz", text: "Ulaşım planlama, trafik mühendisliği ya da şehir verisi üzerinde çalışıyorsan konuşalım.", label: "İletişime geç", href: MAIL },
      }}
    />
  ),
});
