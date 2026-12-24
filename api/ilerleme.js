// Bu dosya öğrencinin ön/son test durumunu, açık aşamasını,
// başarı puanını, rozetlerini ve son denemelerini döndürür.

import {
  GECIS_KURALI,
  ROZET_TANIMLARI,
  asamaDurumunuHesapla,
} from "./_gorevler.js";
import { ServisHatasi, TUM_KRITERLER, kodDogrula, ogrenciBulVeyaOlustur, sb } from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ hata: "Yalnızca GET isteği kabul edilir." });
  }

  try {
    const kod = kodDogrula(req.query?.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    const ogrenci = await ogrenciBulVeyaOlustur(kod);

    const [denemeler, anketKaydi, sonAnketKaydi] = await Promise.all([
      sb(
        `denemeler?kod=eq.${encodeURIComponent(kod)}&order=olusturma.desc&limit=100&select=id,level,gorev_id,puan_hedef,puan_baglam,puan_rol,puan_format,puan_kisit,olusturma`
      ),
      sb(`anket_yanitlari?kod=eq.${encodeURIComponent(kod)}&select=id&limit=1`),
      sb(`testler?kod=eq.${encodeURIComponent(kod)}&tur=eq.son&gorev_id=eq.son_anket&select=id&limit=1`),
    ]);

    const durum = asamaDurumunuHesapla(denemeler);

    const kriterOrtalamalari = {};
    for (const k of TUM_KRITERLER) {
      const degerler = (denemeler || [])
        .map((d) => d[`puan_${k}`])
        .filter((v) => typeof v === "number");
      kriterOrtalamalari[k] =
        degerler.length > 0
          ? Math.round((degerler.reduce((a, b) => a + b, 0) / degerler.length) * 100) / 100
          : null;
    }

    return res.status(200).json({
      kod: ogrenci.kod,
      grup: ogrenci.grup,
      acik_asama: durum.acikAsama,
      toplam_asama: GECIS_KURALI.toplamAsama,
      tamamlanan_sayisi: durum.tamamlananSayisi,
      tumu_tamam: durum.tumuTamam,
      basari_puani: durum.basariPuani,
      gecis_puani: GECIS_KURALI.minDenemePuani,
      toplam_puan: ogrenci.toplam_puan || 0,
      rozetler: (ogrenci.rozetler || []).map((id) => ({
        id,
        ...(ROZET_TANIMLARI[id] || { ad: id, aciklama: "" }),
      })),
      anket_tamam: Boolean(anketKaydi && anketKaydi.length > 0),
      on_test_tamam: Boolean(ogrenci.on_test_tamam),
      son_test_tamam: Boolean(ogrenci.son_test_tamam),
      son_anket_tamam: Boolean(sonAnketKaydi && sonAnketKaydi.length > 0),
      kriter_ortalamalari: kriterOrtalamalari,
      son_denemeler: (denemeler || []).slice(0, 10),
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/ilerleme BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
