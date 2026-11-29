import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { SpotraLogo } from "@/components/projeler/logos";

const TITLE = "Spotra | Mekânlardaki reklam alanları için pazar yeri";
const DESC = "Spotra, mekânların reklama açık yüzeylerini yerel ve ölçülebilir reklam arayan markalarla buluşturan bir pazar yeri projesi. QualiFi Lab.";
const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Spotra";

const theme: ProjectTheme = {
  bg: "#EDEBE6",
  fg: "#111111",
  muted: "#45423c",
  surface: "#ffffff",
  accent: "#FFD400",
  accentFg: "#111111",
  ink: "#111111",
  border: "#cfcbc2",
  display: "'Schibsted Grotesk Variable', system-ui, sans-serif",
  body: "'Schibsted Grotesk Variable', system-ui, sans-serif",
  shout: true,
};

export const Route = createFileRoute("/projeler/spotra/")({
  head: () => projectHead(TITLE, DESC),
  component: () => (
    <ProjectPage
      theme={theme}
      content={{
        lang: "tr",
        logo: <SpotraLogo className="h-9 sm:h-11" />,
        kind: "B2B pazar yeri",
        stage: "Aşama 0: Doğrulama",
        title: "Boş duran her yüzey bir reklam alanı.",
        lead: "Tuvalet kapısının arkası, masa standı, bardak altlığı, ayna. Spotra, mekânların reklama açık yüzeylerini listeler ve bunları belirli bir semte ya da kitleye ulaşmak isteyen markalara kiralar.",
        problemTitle: "Sorun",
        problem: [
          "Yerel markalar Instagram ve Meta reklamlarında giderek daha çok ödüyor ama doğru semtteki doğru kişiye ulaştıklarından emin olamıyor.",
          "Kafe, restoran ve salonlarda müşterinin dakikalarca baktığı yüzeyler boş duruyor ve mekâna hiçbir gelir getirmiyor.",
          "Gerilla ve mekân içi reklam bugün tek tek telefonla, ölçümsüz ve kanıtsız yapılıyor.",
        ],
        stepsTitle: "Nasıl çalışacak",
        steps: [
          { title: "Mekân alanını listeler", text: "Fotoğraf, ölçü, tahmini ziyaretçi ve kitle bilgisiyle. Fiyatı mekân belirler, Spotra bir öneri sunar." },
          { title: "Marka alan ya da paket seçer", text: "Haritadan tek tek alan ya da \"Kadıköy öğrenci paketi\" gibi hazır bir paket seçer, tarihleri belirler." },
          { title: "Yerleşir, kanıtlanır, ölçülür", text: "Baskı ve montaj ayarlanır. Mekân tarihli fotoğraf yükler. Her yerleşimin kendi QR kodu tarama ve ziyareti ölçer." },
        ],
        sidesTitle: "İki taraf da kazanır",
        sides: [
          { title: "Alan sahibi mekânlar", points: ["Boş yüzeyden zahmetsiz ek gelir", "Fiyatın tamamı mekâna. Hizmet bedelini reklamveren öder.", "Hangi reklamın asılacağına mekân onay verir"] },
          { title: "Reklamveren markalar", points: ["Belirli bir semte ve kitleye dar hedefli fiziksel erişim", "Yerleşim kanıtı ve QR ile ölçülebilir sonuç", "Küçük bütçeyle başlayabilen paketler"] },
        ],
        differenceTitle: "Neyi farklı yapacağız",
        difference: [
          { title: "Ölçülebilir fiziksel reklam", text: "Her yerleşime özel QR ve kısa link. Duvar reklamı da dijital reklam gibi raporlanır." },
          { title: "Kanıt gelmeden ödeme yok", text: "Ödeme emanette tutulur, yerleşim fotoğrafı onaylanınca mekâna geçer." },
          { title: "Veriye dayalı fiyat önerisi", text: "Ziyaretçi, bekleme süresi, görünürlük ve kitleden haftalık fiyat önerisi." },
          { title: "Uçtan uca hizmet", text: "Baskı ve montaj dahil. Mekânın ve markanın tek yapması gereken onay vermek." },
        ],
        roadmapTitle: "Yol haritası",
        roadmap: [
          { phase: "Aşama 0", title: "Doğrulama", text: "Mekân ve marka görüşmeleri, ilk kampanyaların elle yürütülmesi.", current: true },
          { phase: "Aşama 1", title: "MVP", text: "Alan kataloğu, harita, talep akışı, yerleşim kanıtı ve QR paneli." },
          { phase: "Aşama 2", title: "Pazar yeri", text: "Emanet ödeme, öğrenen fiyat motoru, paket oluşturucu." },
          { phase: "Aşama 3", title: "Ölçek", text: "Yeni semtler ve şehirler, self-servis reklamveren paneli." },
        ],
        demo: {
          label: "Demoyu aç (örnek veri)",
          href: "/projeler/spotra/demo/index.html",
          note: "Erken bir tıklanabilir demo. Tüm mekânlar ve sayılar örnektir, veriler yalnızca bu tarayıcıda kalır.",
        },
        cta: { title: "İlk mekânları ve markaları arıyoruz", text: "Reklama açık bir alanın varsa ya da yerel reklamı denemek istiyorsan yaz. İlk kampanyaları birlikte kuruyoruz.", label: "Bize yaz", href: MAIL },
      }}
    />
  ),
});
