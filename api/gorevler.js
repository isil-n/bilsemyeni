// Bu dosya 8 aşamalı oyun görevlerini (kilit ve tamamlanma durumuyla birlikte)
// veya ön/son test görevlerini döndürür.

import {
  GECIS_KURALI,
  GOREVLER,
  TEST_GOREVLERI,
  asamaDurumunuHesapla,
} from "./_gorevler.js";
import { ServisHatasi, kodDogrula, ogrenciBulVeyaOlustur, sb } from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ hata: "Yalnızca GET isteği kabul edilir." });
  }

  try {
    const mod = req.query?.mod;
    if (mod === "on" || mod === "son") {
      return res.status(200).json({
        mod,
        gorevler: TEST_GOREVLERI[mod],
      });
    }

    const kod = kodDogrula(req.query?.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    const ogrenci = await ogrenciBulVeyaOlustur(kod);
    if (ogrenci.grup !== "oyun") {
      return res.status(403).json({ hata: "Bu ekran yalnızca eğitim grubu öğrencileri içindir." });
    }

    const denemeler = await sb(
      `denemeler?kod=eq.${encodeURIComponent(kod)}&select=gorev_id,puan_hedef,puan_baglam,puan_rol,puan_format,puan_kisit`
    );
    const durum = asamaDurumunuHesapla(denemeler);

    const gorevler = Object.values(GOREVLER).map((g) => {
      const enIyiPuan = durum.enIyiPuanlar[g.id] || 0;
      return {
        ...g,
        en_iyi_puan: enIyiPuan,
        tamamlandi: enIyiPuan >= GECIS_KURALI.minDenemePuani,
        kilitli: g.asama > durum.acikAsama,
      };
    });

    return res.status(200).json({
      acik_asama: durum.acikAsama,
      gecis_puani: GECIS_KURALI.minDenemePuani,
      gorevler,
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/gorevler BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
