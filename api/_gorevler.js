// Bu dosya ortaokul (5-8. sınıf) seviyesine uygun 3 aşamalı "zayıf promptu geliştirme" görevlerini,
// kilit açma puan kuralını ve rozet tanımlarını içerir.
// Not: Mevcut Supabase denemeler kayıtlarıyla uyum için görev kimlikleri (g1, g3, g4) korunmuştur.

export const GECIS_KURALI = {
  minDenemePuani: 60, // Sonraki aşamanın açılması için gereken en az puan (0-100)
  toplamAsama: 3,
};

export const ASAMA_KRITERLERI = {
  1: ["hedef", "baglam", "rol", "format", "kisit"],
  2: ["hedef", "baglam", "rol", "format", "kisit"],
  3: ["hedef", "baglam", "rol", "format", "kisit"],
};

export const ASAMA_GERI_BILDIRIM_STILI = {
  1: "Give 2 clear, encouraging improvement tips in Turkish explaining which criteria (hedef, baglam, rol, format, kisit) are still missing or weak.",
  2: "Do NOT rewrite the whole prompt; ask 2 guiding questions in Turkish so the student notices what is missing.",
  3: "Give a concise strengths and weaknesses review in Turkish for a middle school student.",
};

// 3 sıralı aşama: Öğrenciye zayıf prompt + zayıf yapay zekâ yanıtı gösterilir;
// görev metinleri cevabı doğrudan veya dolaylı olarak ele vermez.
export const GOREVLER = {
  g1: {
    id: "g1",
    asama: 1,
    tip: "duzelt",
    baslik: "Aşama 1: Küresel Isınma Sunumu",
    metin: "Bir öğrenci ödevi için aşağıdaki promptu yazdı ama aldığı yanıt işine yaramadı. Prompttaki eksikleri düşün ve ödeve daha uygun bir yanıt almak için promptu yeniden yaz.",
    zayifPrompt: "Küresel ısınma hakkında bilgi ver.",
    zayifCevap: "Küresel ısınma, antropojenik sera gazı emisyonlarının atmosferdeki radyatif zorlamayı artırması sonucu troposferik sıcaklıkların uzun dönemli artışını ifade eder... (sayfalarca süren ağır ve karmaşık bir metin)",
  },
  g3: {
    id: "g3",
    asama: 2,
    tip: "duzelt",
    baslik: "Aşama 2: Tarih Sınavına Hazırlık",
    metin: "Bir öğrenci sınavına çalışmak için aşağıdaki promptu yazdı ama aldığı sorular işine yaramadı. Promptta nelerin eksik olduğunu fark et ve yeniden yaz.",
    zayifPrompt: "Osmanlı soruları yaz.",
    zayifCevap: "1. Tanzimat Fermanı'nın hukuki sonuçlarını tartışınız. 2. İltizam sisteminin 17. yüzyıldaki dönüşümünü açıklayınız... (seviyeye uymuyor ve doğru cevaplar verilmemiş)",
  },
  g4: {
    id: "g4",
    asama: 3,
    tip: "duzelt",
    baslik: "Aşama 3: Kahvaltı Önerisi",
    metin: "Bir öğrenci okul sabahı için öneri istedi ama gelen yanıt hiç uygulanabilir değildi. Prompttaki eksikleri düşünerek yeniden yaz.",
    zayifPrompt: "Bana kahvaltı öner.",
    zayifCevap: "Sabahları avokadolu somonlu kinoa kasesi, ev yapımı granola ve taze sıkılmış detoks suyu hazırlayabilirsiniz... (uzun sürüyor ve malzemeler evde yok)",
  },
};

// Ön/son testler artık A4 kâğıdıyla toplandığı için boş bırakılmıştır (eski api/test.js import uyumu için).
export const TEST_GOREVLERI = { on: [], son: [] };

export const ROZET_TANIMLARI = {
  ilk_adim: { ad: "İlk Adım", aciklama: "İlk prompt değerlendirmeni tamamladın." },
  rol_ustasi: { ad: "Rol Ustası", aciklama: "Rol kriterinden tam puan (5/5) aldın." },
  kisit_avcisi: { ad: "Kısıt Avcısı", aciklama: "Kısıt kriterinden tam puan (5/5) aldın." },
  asama_gecici: { ad: "Aşama Fatihi", aciklama: "Bir aşamayı geçip yenisini açtın." },
  mukemmeliyetci: { ad: "Mükemmeliyetçi", aciklama: "Bir denemede tüm kriterlerden en az 4 puan aldın." },
  atolye_mezunu: { ad: "Atölye Mezunu", aciklama: "3 aşamanın tamamını başarıyla bitirdin!" },
};

/**
 * Aktif kriterlerin ortalamasını (0-5) ve deneme puanını (ortalama * 20, 0-100) hesaplar.
 */
export function denemePuaniHesapla(puanlar, aktifKriterler) {
  const degerler = aktifKriterler.map((k) => puanlar[k]).filter((v) => typeof v === "number");
  if (degerler.length === 0) return { ortalama: 0, denemePuani: 0 };
  const toplam = degerler.reduce((acc, v) => acc + v, 0);
  const ortalama = toplam / degerler.length;
  return {
    ortalama: Math.round(ortalama * 100) / 100,
    denemePuani: Math.round(ortalama * 20),
  };
}

/**
 * Veritabanındaki denemeler listesine göre her görev için en yüksek puanı
 * ve öğrencinin kilidini açtığı en yüksek aşamayı (1..3) hesaplar.
 */
export function asamaDurumunuHesapla(denemeler) {
  const enIyiPuanlar = {};
  for (const d of denemeler || []) {
    const g = GOREVLER[d.gorev_id];
    if (!g) continue;
    const kriterler = ASAMA_KRITERLERI[g.asama] || ASAMA_KRITERLERI[1];
    const vals = kriterler.map((k) => d[`puan_${k}`]).filter((v) => typeof v === "number");
    if (vals.length === 0) continue;
    const puan = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 20);
    if (!enIyiPuanlar[g.id] || puan > enIyiPuanlar[g.id]) {
      enIyiPuanlar[g.id] = puan;
    }
  }

  const siraliGorevler = Object.values(GOREVLER).sort((a, b) => a.asama - b.asama);
  let acikAsama = 1;
  for (const g of siraliGorevler) {
    if ((enIyiPuanlar[g.id] || 0) >= GECIS_KURALI.minDenemePuani) {
      acikAsama = Math.min(GECIS_KURALI.toplamAsama + 1, g.asama + 1);
    } else {
      break;
    }
  }

  const tamamlananSayisi = siraliGorevler.filter(
    (g) => (enIyiPuanlar[g.id] || 0) >= GECIS_KURALI.minDenemePuani
  ).length;
  const tumuTamam = tamamlananSayisi >= GECIS_KURALI.toplamAsama;
  const basariPuani = Math.round(
    siraliGorevler.reduce((acc, g) => acc + (enIyiPuanlar[g.id] || 0), 0) /
      GECIS_KURALI.toplamAsama
  );

  return {
    enIyiPuanlar,
    acikAsama: Math.min(GECIS_KURALI.toplamAsama, acikAsama),
    tamamlananSayisi,
    tumuTamam,
    basariPuani,
  };
}

/**
 * Öğrencinin kazandığı yeni rozetleri belirler.
 */
export function yeniRozetleriBul({ mevcutRozetler, puanlar, aktifKriterler, asamaGecti, tumuTamam }) {
  const sahip = new Set(mevcutRozetler || []);
  const yeniler = [];

  const ekle = (id) => {
    if (!sahip.has(id)) {
      sahip.add(id);
      yeniler.push(id);
    }
  };

  ekle("ilk_adim");
  if (puanlar.rol === 5) ekle("rol_ustasi");
  if (puanlar.kisit === 5) ekle("kisit_avcisi");
  if (asamaGecti) ekle("asama_gecici");
  if (tumuTamam) ekle("atolye_mezunu");

  const tumuIyi =
    aktifKriterler.length > 0 &&
    aktifKriterler.every((k) => typeof puanlar[k] === "number" && puanlar[k] >= 4);
  if (tumuIyi) ekle("mukemmeliyetci");

  return {
    tumRozetler: Array.from(sahip),
    yeniRozetler: yeniler,
  };
}
