# MIS203 ekip panosu (/projeler/mis203-futbol)

Açık, linkle erişilen ders projesi panosu. Liste dışı (`unlisted`) ve `noindex`.

- İçerik: `src/lib/mis203-content.ts`
- Sayfa: `src/components/projeler/mis203/Mis203Page.tsx`
- Durum API'si: `/api/mis203-state` (`src/lib/mis203-board.server.ts`)
- Yorumlar: `/api/comments?page=mis203-futbol` (yalnız bu sayfa herkese açık; Özşanal sahip kontrolünde kalır)

Kayıt yeri: mevcut `qualifi_section_comments` tablosu, yeni şema yok.
- Yorumlar: `page_id = 'mis203-futbol'`
- Görev durumu / isim / kontrol listesi olayları: `page_id = 'mis203-futbol:state'`,
  `section_id` = anahtar (`t:<görev>`, `n:k1..k5`, `c:<madde>`), `body` = değer. Anahtar başına en yeni görünür satır geçerli.

Vandalizm geri alma: ilgili satırlarda `hidden = true` yap; bir önceki değer geri gelir.
Yerelde servis anahtarı yoksa her iki API bellek içi depo kullanır (yalnız `vite dev`).
