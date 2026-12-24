// Bu dosya öğrencinin gönderdiği oyun promptunu Gemini API ile değerlendirir,
// 60 puan barajıyla sonraki aşamanın kilidini açar, rozet ve toplam puanı günceller.

import {
  ASAMA_KRITERLERI,
  GECIS_KURALI,
  GOREVLER,
  ROZET_TANIMLARI,
  asamaDurumunuHesapla,
  denemePuaniHesapla,
  yeniRozetleriBul,
} from "./_gorevler.js";
import { ANA_TALIMAT, levelEkiOlustur } from "./_talimat.js";
import {
  ServisHatasi,
  geminiDegerlendir,
  govdeOku,
  kodDogrula,
  ogrenciBulVeyaOlustur,
  promptDogrula,
  sb,
} from "./_yardimci.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ hata: "Yalnızca POST isteği kabul edilir." });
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

    const gorev = GOREVLER[govde.gorevId];
    if (!gorev) {
      return res.status(400).json({ hata: "Geçersiz görev seçimi." });
    }

    const temizPrompt = promptDogrula(govde.prompt);
    if (!temizPrompt) {
      return res.status(400).json({ hata: "Komut 3 ile 1000 karakter arasında olmalı." });
    }

    const ogrenci = await ogrenciBulVeyaOlustur(kod);
    if (ogrenci.grup !== "oyun") {
      return res.status(403).json({ hata: "Bu ekran yalnızca eğitim grubu öğrencileri içindir." });
    }

    if (!ogrenci.on_test_tamam) {
      return res.status(403).json({ hata: "Uygulamaya geçmeden önce ön testi tamamlamalısın." });
    }

    // Öğrencinin önceki denemelerine bakarak hangi aşamaların açık olduğunu belirle
    const oncekiDenemeler = await sb(
      `denemeler?kod=eq.${encodeURIComponent(kod)}&select=gorev_id,puan_hedef,puan_baglam,puan_rol,puan_format,puan_kisit`
    );
    const oncekiDurum = asamaDurumunuHesapla(oncekiDenemeler);

    if (gorev.asama > oncekiDurum.acikAsama) {
      return res.status(403).json({
        hata: `Bu aşama henüz kilitli. Önce Aşama ${oncekiDurum.acikAsama} görevinden en az ${GECIS_KURALI.minDenemePuani} puan almalısın.`,
      });
    }

    // Günlük deneme sınırı (öğrenci başına 100/gün)
    const dunden = encodeURIComponent(new Date(Date.now() - 24 * 3600 * 1000).toISOString());
    const son24Saat = await sb(
      `denemeler?kod=eq.${encodeURIComponent(kod)}&olusturma=gte.${dunden}&select=id&limit=100`
    );
    if (son24Saat && son24Saat.length >= 100) {
      return res.status(429).json({ hata: "Günlük deneme sınırına (100) ulaştın. Yarın tekrar dene." });
    }

    const aktifKriterler = ASAMA_KRITERLERI[gorev.asama] || ["hedef"];
    const guvenliPrompt = temizPrompt.replace(/<\/?ogrenci_promptu>/gi, "");

    const ekBilgi =
      gorev.tip === "direkt"
        ? `TARGET AI OUTPUT: ${gorev.beklenenCevap}`
        : `WEAK PROMPT: ${gorev.zayifPrompt}\nWEAK AI OUTPUT: ${gorev.zayifCevap}`;

    const { puanlar, geri_bildirim } = await geminiDegerlendir({
      systemInstruction: ANA_TALIMAT + levelEkiOlustur(gorev.asama),
      userText: `TASK: ${gorev.metin}\n${ekBilgi}\n\n<ogrenci_promptu>\n${guvenliPrompt}\n</ogrenci_promptu>`,
      aktifKriterler,
    });

    const yeniKayit = {
      kod,
      level: Math.min(5, gorev.asama),
      gorev_id: gorev.id,
      prompt: temizPrompt,
      puan_hedef: puanlar.hedef,
      puan_baglam: puanlar.baglam,
      puan_rol: puanlar.rol,
      puan_format: puanlar.format,
      puan_kisit: puanlar.kisit,
      geri_bildirim,
    };

    await sb("denemeler", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(yeniKayit),
    });

    const { denemePuani } = denemePuaniHesapla(puanlar, aktifKriterler);
    const yeniDurum = asamaDurumunuHesapla([...(oncekiDenemeler || []), yeniKayit]);
    const asamaGecti =
      denemePuani >= GECIS_KURALI.minDenemePuani &&
      yeniDurum.acikAsama > oncekiDurum.acikAsama;

    const { tumRozetler, yeniRozetler } = yeniRozetleriBul({
      mevcutRozetler: ogrenci.rozetler,
      puanlar,
      aktifKriterler,
      asamaGecti,
      tumuTamam: yeniDurum.tumuTamam,
    });

    const yeniToplamPuan = (ogrenci.toplam_puan || 0) + denemePuani;

    await sb(`ogrenciler?kod=eq.${encodeURIComponent(kod)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        level: Math.min(5, yeniDurum.acikAsama),
        toplam_puan: yeniToplamPuan,
        rozetler: tumRozetler,
      }),
    });

    return res.status(200).json({
      asama: gorev.asama,
      acik_asama: yeniDurum.acikAsama,
      puanlar,
      geri_bildirim,
      deneme_puani: denemePuani,
      gecis_puani: GECIS_KURALI.minDenemePuani,
      asama_gecti: denemePuani >= GECIS_KURALI.minDenemePuani,
      yeni_kilit_acildi: asamaGecti,
      tumu_tamam: yeniDurum.tumuTamam,
      basari_puani: yeniDurum.basariPuani,
      toplam_puan: yeniToplamPuan,
      yeni_rozetler: yeniRozetler.map((id) => ({ id, ...ROZET_TANIMLARI[id] })),
    });
  } catch (err) {
    if (err instanceof ServisHatasi) {
      return res.status(err.status).json({ hata: err.message });
    }
    console.error("[/api/degerlendir BEKLENMEYEN_HATA]", err.name, err.message);
    return res.status(500).json({ hata: "Sunucu hatası. Biraz sonra tekrar dene." });
  }
}
