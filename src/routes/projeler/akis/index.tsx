import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { AkisLogo } from "@/components/projeler/logos";

const TITLE = "Akış | Davranış ve emisyon açısından doğru trafik dijital ikizi";
const DESC = "Akış, gerçek sürücü davranışından öğrenen trafik dijital ikizleri üzerine bir QualiFi Lab araştırma projesi. İlk soru: Sürücü modeli seçimi, bir yol kararının emisyon sonucunu değiştirir mi?";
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
        kind: "Araştırma · Trafik dijital ikizi",
        stage: "Aşama 0: Araştırma sorusu ve danışman",
        title: "Şehrin trafiğini, sürücüsüyle birlikte modellemek.",
        lead: "Akış, trafik dijital ikizleri üzerine bir araştırma projesi. Odak noktası, ikizin gerçek sürücü davranışını ve buna bağlı emisyonu ne kadar doğru yansıttığı. Önce araştırma sorularını yanıtlamayı, sonra sonuçları belediyelerin ve planlama ekiplerinin kullanabileceği bir araca dönüştürmeyi hedefliyoruz.",
        problemTitle: "Neden önemli",
        problem: [
          "Belediyeler yol, kavşak ve sinyal kararlarını giderek daha çok simülasyonla veriyor. Simülasyondaki sürücüler ise genellikle genel formüllerle temsil ediliyor.",
          "Bu formüller ortalama hızı iyi tutturabiliyor, ama ani fren ve kalkışların dağılımını kaçırabiliyor. Emisyon ise tam olarak bu ivmelere duyarlı.",
          "Dijital ikizlerin bir değişikliğin sonucunu ne kadar doğru tahmin ettiği, literatürde hâlâ az test edilmiş bir soru.",
        ],
        stepsTitle: "Araştırma soruları",
        steps: [
          { title: "Davranış kararı değiştirir mi?", text: "Gerçek yörüngelerden öğrenilmiş sürücüler, klasik modellerin yerine konduğunda iki senaryo arasındaki emisyon sıralaması değişiyor mu? İlk çalışılacak soru bu." },
          { title: "Kaç sensör yeter?", text: "Seyrek sayım ve kamera verisinden, bir koridordaki bütün araçların hareketi ve emisyonu ne doğrulukla yeniden kurulabilir?" },
          { title: "İkiz ne kadar güvenilir?", text: "Gerçekleşmiş bir müdahalenin öncesiyle kalibre edilen ikiz sonrasını doğru tahmin ediyor mu, belirsizliğini doğru gösteriyor mu?" },
        ],
        sidesTitle: "Kimlerle çalışmak istiyoruz",
        sides: [
          { title: "Akademi", points: ["Ulaştırma ve trafik mühendisliği araştırmacıları", "Mikro-simülasyon ve makine öğrenmesi üzerine çalışan laboratuvarlar", "Ortak bildiri ve proje başvuruları"] },
          { title: "Şehirler ve planlama ekipleri", points: ["Belediyelerin ulaşım planlama birimleri", "Ulaşım danışmanlık firmaları", "Anonim ve izinli veri paylaşımıyla pilot çalışmalar"] },
        ],
        differenceTitle: "Yaklaşımımız",
        difference: [
          { title: "Açık araçlar", text: "Çalışmalar açık kaynak SUMO simülatörü üzerinde yürütülüyor. Kod ve yöntem tekrarlanabilir olacak." },
          { title: "Saniyelik emisyon", text: "Emisyon ortalama hızdan değil, her aracın saniyelik hız ve ivmesinden hesaplanıyor. Birden fazla emisyon modeli karşılaştırılıyor." },
          { title: "Olumsuz sonuç da sonuçtur", text: "Hipotezler önceden yazılıyor. Klasik modeller yeterli çıkarsa bu da raporlanacak." },
          { title: "Gizlilik baştan", text: "Saha verisi kaynağında işlenecek. Plaka ve yüz saklanmayacak, yalnızca anonim hareket verisi kullanılacak." },
        ],
        roadmapTitle: "Yol haritası",
        roadmap: [
          { phase: "Aşama 0", title: "Soru ve danışman", text: "İlk araştırma sorusunun netleşmesi, akademik danışman ve veri erişimi.", current: true },
          { phase: "Aşama 1", title: "Kavram kanıtı", text: "Açık verilerle ilk deney ve bir bildiri." },
          { phase: "Aşama 2", title: "Araştırma programı", text: "Diğer iki soru, proje desteği ve izinli saha verisi." },
          { phase: "Aşama 3", title: "Araç", text: "Sonuçlara bağlı olarak planlama ekipleri için bir ikiz doğrulama aracı." },
        ],
        cta: { title: "Araştırma ortakları arıyoruz", text: "Trafik simülasyonu, dijital ikiz ya da şehir verisi üzerinde çalışıyorsan konuşalım.", label: "İletişime geç", href: MAIL },
      }}
    />
  ),
});
