// Bu dosya ön test başındaki yapay zekâ kullanım anketini ve son test sonundaki
// "bu çalışma katkı sağladı mı?" değerlendirme anketini doğrular ve kaydeder.

import { ServisHatasi, govdeOku, kodDogrula, ogrenciBulVeyaOlustur, sb } from "./_yardimci.js";

function metinSec(deger, max = 200) {
  if (typeof deger !== "string") return "";
  return deger.trim().slice(0, max);
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const kod = kodDogrula(req.query?.kod);
      if (!kod) {
        return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
      }
      const tur = req.query?.tur === "son" ? "son" : "on";
      if (tur === "son") {
        const kayit = await sb(
          `testler?kod=eq.${encodeURIComponent(kod)}&tur=eq.son&gorev_id=eq.son_anket&select=id&limit=1`
        );
        return res.status(200).json({ tamamlandi: Boolean(kayit && kayit.length > 0) });
      }
      const kayit = await sb(`anket_yanitlari?kod=eq.${encodeURIComponent(kod)}&select=id&limit=1`);
      return res.status(200).json({ tamamlandi: Boolean(kayit && kayit.length > 0) });
    } catch (err) {
      if (err instanceof ServisHatasi) return res.status(err.status).json({ hata: err.message });
      return res.status(500).json({ hata: "Sunucu hatası." });
    }
  }

  if (req.method !== "POST") {
    return res.status(405).json({ hata: "Yalnızca GET veya POST isteği kabul edilir." });
  }

  try {
    const govde = govdeOku(req);
    if (!govde) {
      return res.status(400).json({ hata: "Geçersiz JSON verisi." });
    }

    const kod = kodDogrula(govde.kod);
    if (!kod) {
      return res.status(400).json({ hata: "Öğrenci kodu 1, 2, 3 gibi yalnızca rakam olmalı." });
    }

    await ogrenciBulVeyaOlustur(kod);

    // Son test değerlendirme anketi
    if (govde.tur === "son") {
      const katki = metinSec(govde.katki_sagladi_mi, 100);
      const etkili = metinSec(govde.etkili_kullanim, 100);
      const faydali = metinSec(govde.en_faydali_bolum, 150);
      if (!katki || !etkili || !faydali) {
        return res.status(400).json({ hata: "Lütfen tüm soruları yanıtla." });
      }

      const mevcut = await sb(
        `testler?kod=eq.${encodeURIComponent(kod)}&tur=eq.son&gorev_id=eq.son_anket&select=id&limit=1`
      );
      if (mevcut && mevcut.length > 0) {
        return res.status(200).json({ mesaj: "Değerlendirme zaten kaydedilmiş." });
      }

      await sb("testler", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          kod,
          tur: "son",
          gorev_id: "son_anket",
          prompt: JSON.stringify({
            katki_sagladi_mi: katki,
            etkili_kullanim: etkili,
            en_faydali_bolum: faydali,
            gorus: metinSec(govde.gorus, 500) || null,
          }),
        }),
      });
      return res.status(200).json({ mesaj: "Değerlendirme kaydedildi." });
    }

    // Ön test yapay zekâ kullanım anketi
    const yas = Number(govde.yas);
    if (!Number.isInteger(yas) || yas < 10 || yas > 18) {
      return res.status(400).json({ hata: "Lütfen geçerli bir yaş (10-18) gir." });
    }

    const zorunluAlanlar = {
      kullanim_sikligi: metinSec(govde.kullanim_sikligi, 100),
      kullanim_alani: metinSec(govde.kullanim_alani, 150),
      tercih_yz: metinSec(govde.tercih_yz, 100),
      ortalama_soru_sayisi: metinSec(govde.ortalama_soru_sayisi, 100),
      ek_baglam_ihtiyaci: metinSec(govde.ek_baglam_ihtiyaci, 100),
      beklenti_karsilamama_sikligi: metinSec(govde.beklenti_karsilamama_sikligi, 100),
      konusma_sonlandirma: metinSec(govde.konusma_sonlandirma, 100),
    };

    for (const deger of Object.values(zorunluAlanlar)) {
      if (!deger) {
        return res.status(400).json({ hata: "Lütfen tüm anket sorularını yanıtla." });
      }
    }

    const mevcut = await sb(`anket_yanitlari?kod=eq.${encodeURIComponent(kod)}&select=id&limit=1`);
    if (mevcut && mevcut.length > 0) {
      return res.status(200).json({ mesaj: "Anket zaten kaydedilmiş." });
    }

    await sb("anket_yanitlari", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        kod,
        yas,
        ...zorunluAlanlar,
        ekstra_gorus: metinSec(govde.ekstra_gorus, 500) || null,
      }),
    });

    return res.status(200).json({ mesaj: "Anket kaydedildi." });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/anket BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
