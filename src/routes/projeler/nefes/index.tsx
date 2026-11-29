import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage, projectHead, type ProjectTheme } from "@/components/projeler/ProjectPage";
import { NefesLogo } from "@/components/projeler/logos";

const TITLE = "Nefes | Kavşakta çevrimdışı emisyon tahmini";
const DESC = "Nefes, internetsiz çalışan küçük bir yapay zekâ modeliyle kavşaktaki duruş-kalkıştan anlık egzoz emisyonu tahmin etmeyi hedefleyen bir QualiFi Lab hackathon projesi.";
const MAIL = "mailto:talha.guler@ozu.edu.tr?subject=Nefes";

const theme: ProjectTheme = {
  bg: "#E6F4FF",
  fg: "#073B4C",
  muted: "#2f5b6b",
  surface: "#ffffff",
  accent: "#06D6A0",
  accentFg: "#04303d",
  ink: "#04866a",
  border: "#bcdcf0",
  display: "'Onest Variable', system-ui, sans-serif",
  body: "'Onest Variable', system-ui, sans-serif",
};

export const Route = createFileRoute("/projeler/nefes/")({
  head: () => projectHead(TITLE, DESC),
  component: () => (
    <ProjectPage
      theme={theme}
      content={{
        lang: "tr",
        logo: <NefesLogo className="h-9 sm:h-11" />,
        kind: "Hackathon · Çevrimdışı yapay zekâ · Çevre",
        stage: "Hackathon başvurusu: fikir aşaması",
        title: "Kavşağın ne kadar kirlettiğini, internetsiz görmek.",
        lead: "Nefes, telefonda ya da kavşaktaki küçük bir cihazda internetsiz çalışan bir yapay zekâ modeliyle araçların duruş-kalkış ve hızlanma davranışından anlık egzoz emisyonu tahmin etmeyi hedefliyor. Görüntü cihazdan çıkmıyor, yalnızca anonim özetler paylaşılıyor. Tech Istanbul \"Şehrin Geleceğini Kodla\" hackathonu için geliştirilecek; kodu hackathon süresince yazılacak.",
        problemTitle: "Sorun",
        problem: [
          "Hava kalitesi istasyonları kirliliği ölçüyor ama kaynağını kavşak düzeyinde göstermiyor.",
          "Trafik sensörleri sayım ve hız ölçüyor, ama emisyonun büyük kısmını belirleyen duruş-kalkış ve ani hızlanmaları emisyona çevirmiyor.",
          "Bir sinyal değişikliğinin emisyon etkisini görmek bugün pahalı ve uzun simülasyon çalışmaları gerektiriyor.",
        ],
        stepsTitle: "Nasıl çalışacak",
        steps: [
          { title: "Cihazda gör", text: "Küçük bir model araçları cihaz üzerinde tespit edip takip eder. Görüntü kare kare işlenir ve atılır." },
          { title: "Davranıştan emisyona", text: "Her aracın saniyelik hızı ve ivmesinden CO2 ve NOx tahmini yapılır, kavşak için özetlenir." },
          { title: "Karşılaştır ve dene", text: "Panel, tahmini açık hava kalitesi verisiyle yan yana gösterir. Yeşil ışık süresi değişirse ne olacağını yaklaşık olarak hesaplar." },
        ],
        sidesTitle: "Kimler için",
        sides: [
          { title: "Şehir ekipleri", points: ["Trafik sinyal planlama ekipleri", "Hava kalitesi ve çevre birimleri", "İlçe belediyeleri"] },
          { title: "Şehirde yaşayanlar", points: ["Kavşak çevresinde yaşayan ve çalışanlar", "Trafikte vakit geçiren herkes", "Hiçbir kişisel veri toplanmadan"] },
        ],
        differenceTitle: "Neyi farklı yapmayı hedefliyoruz",
        difference: [
          { title: "Çevrimdışı", text: "İnternet bağlantısı gerekmez. Ucuz bir telefon ya da küçük bir bilgisayar yeterli olur." },
          { title: "Görüntü cihazdan çıkmaz", text: "Plaka ve yüz tanıma yok. Merkeze yalnızca anonim sayılar gider." },
          { title: "Davranışa dayalı emisyon", text: "Ortalama hız yerine duruş-kalkış ve hızlanmadan hesap." },
          { title: "Kararı insan verir", text: "Sistem öneri sunar, sinyal planını kendisi değiştirmez. Her sayı tahmin olarak işaretlenir." },
        ],
        roadmapTitle: "Takvim",
        roadmap: [
          { phase: "29 Kasım", title: "Başvuru", text: "Fikir ve başvuru formu.", current: true },
          { phase: "4 Aralık", title: "Seçim", text: "10 takımın açıklanması." },
          { phase: "12–13 Aralık", title: "Hackathon", text: "Prototipin sıfırdan geliştirilmesi ve canlı demo." },
          { phase: "Sonrası", title: "Pilot", text: "Sonuçlara göre şehir ekipleriyle pilot görüşmesi." },
        ],
        cta: { title: "Fikre katkı vermek ister misin?", text: "Trafik, hava kalitesi ya da cihaz içi yapay zekâ üzerine çalışıyorsan yaz.", label: "İletişime geç", href: MAIL },
      }}
    />
  ),
});
