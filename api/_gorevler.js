// Bu dosya ortaokul (5-8. sınıf) seviyesine uygun 8 aşamalı sıralı oyun görevlerini,
// ön/son test görev çiftlerini, kilit açma puan kuralını ve rozet tanımlarını içerir.

export const GECIS_KURALI = {
  minDenemePuani: 60, // Sonraki aşamanın açılması için gereken en az puan (0-100)
  toplamAsama: 8,
};

export const ASAMA_KRITERLERI = {
  1: ["hedef"],
  2: ["hedef", "baglam"],
  3: ["hedef", "baglam", "rol"],
  4: ["hedef", "baglam", "rol", "format"],
  5: ["hedef", "baglam", "rol", "format", "kisit"],
  6: ["hedef", "baglam", "rol", "format", "kisit"],
  7: ["hedef", "baglam", "rol", "format", "kisit"],
  8: ["hedef", "baglam", "rol", "format", "kisit"],
};

export const ASAMA_GERI_BILDIRIM_STILI = {
  1: "Give ONE short, simple, encouraging improvement tip in Turkish for a middle school student.",
  2: "Give 1 or 2 concrete improvement tips in Turkish about goal and context.",
  3: "Give 1 or 2 concrete improvement tips in Turkish including role.",
  4: "Give 2 specific tips in Turkish including format.",
  5: "Give 2 specific tips AND one short improved example sentence in Turkish.",
  6: "Do NOT rewrite the prompt directly; ask 2 guiding questions in Turkish so the student notices what was missing.",
  7: "Do NOT rewrite the prompt directly; ask 2 guiding questions in Turkish so the student notices what was missing.",
  8: "Give a concise strengths and weaknesses review in Turkish for a middle school student.",
};

// 8 sıralı aşama: İlk 5'i doğrudan hedef/beklenen yanıt -> prompt yazma;
// Son 3'ü zayıf prompt + zayıf yanıt -> eksiği bulup promptu düzenleme.
export const GOREVLER = {
  g1: {
    id: "g1",
    asama: 1,
    tip: "direkt",
    baslik: "Aşama 1: Net İstek (Su Döngüsü)",
    metin: "Aşağıdaki hedef çıktıyı elde etmek için yapay zekâya vereceğin komutu (promptu) yaz.",
    beklenenCevap: "6. sınıf fen bilimleri dersine uygun şekilde yağmurun nasıl oluştuğu ve su döngüsünün 4 aşamasının basitçe anlatıldığı kısa bir açıklama.",
  },
  g2: {
    id: "g2",
    asama: 2,
    tip: "direkt",
    baslik: "Aşama 2: Bağlam Ekleme (Tarih Quizi)",
    metin: "Yapay zekânın tam ihtiyacına uygun soru üretebilmesi için konu ve amaç bilgisini (bağlamı) de ekleyerek komutunu yaz.",
    beklenenCevap: "Yarınki 7. sınıf Sosyal Bilgiler sınavına hazırlık için İstanbul'un Fethi konusundan 5 soruluk çalışma quizi ve cevap anahtarı.",
  },
  g3: {
    id: "g3",
    asama: 3,
    tip: "direkt",
    baslik: "Aşama 3: Rol Verme (Matematik Rehberi)",
    metin: "Yapay zekâya uygun bir uzmanlık rolü (ör. sabırlı bir matematik öğretmeni) vererek aşağıdaki çıktıyı ürettirecek komutu yaz.",
    beklenenCevap: "Kesirlerde toplama işlemini hiç bilmeyen bir 5. sınıf öğrencisine günlük hayattan pizza örneğiyle adım adım anlatan sıcak bir ders açıklaması.",
  },
  g4: {
    id: "g4",
    asama: 4,
    tip: "direkt",
    baslik: "Aşama 4: Biçim Belirleme (Karşılaştırma Tablosu)",
    metin: "Yapay zekânın yanıtı düzenli bir biçimde (tablo, liste vb.) vermesini sağlayacak komutunu yaz.",
    beklenenCevap: "Bitki ve hayvan hücresindeki ortak ve farklı organelleri gösteren 3 sütunlu bir karşılaştırma tablosu ve altına 3 maddelik kısa özet.",
  },
  g5: {
    id: "g5",
    asama: 5,
    tip: "direkt",
    baslik: "Aşama 5: Kısıt Koyma (Kitap Özeti)",
    metin: "Hedef, bağlam, rol, format ve uzunluk/dil kısıtlarının tamamını kullanarak aşağıdaki çıktıyı ürettirecek komutu yaz.",
    beklenenCevap: "Okul kitap kulübü için en fazla 120 kelimede, spoiler (sürpriz bozan) vermeden, 7. sınıf seviyesinde sade bir dille yazılmış 4 maddelik kitap tanıtımı.",
  },
  g6: {
    id: "g6",
    asama: 6,
    tip: "duzelt",
    baslik: "Aşama 6: Eksiği Bul ve Düzenle (İklim Sunumu)",
    metin: "Aşağıdaki prompt yüzünden yapay zekâ çok uzun ve zor bir metin yazdı. Önce prompttaki eksikleri düşün, sonra promptu tüm kriterleri içerecek şekilde yeniden yaz.",
    zayifPrompt: "Küresel ısınma hakkında bilgi ver.",
    zayifCevap: "Küresel ısınma, antropojenik sera gazı emisyonlarının atmosferdeki radyatif zorlamayı artırması sonucu troposferik sıcaklıkların uzun dönemli artışını ifade eder... (800 kelimelik ağır akademik metin)",
  },
  g7: {
    id: "g7",
    asama: 7,
    tip: "duzelt",
    baslik: "Aşama 7: Eksiği Bul ve Düzenle (Kodlama Dersi)",
    metin: "Bir ortaokul öğrencisi döngüleri öğrenmek için aşağıdaki promptu yazdı ama cevabı hiç anlamadı. Prompttaki eksikleri belirleyip daha etkili hale getir.",
    zayifPrompt: "Python döngüleri anlat.",
    zayifCevap: "Python'da iteratif kontrol yapıları iterable nesneler üzerinde __iter__ ve __next__ protokolünü kullanarak çalışır. Bellek verimliliği için generator ifadeleri tercih edilebilir...",
  },
  g8: {
    id: "g8",
    asama: 8,
    tip: "duzelt",
    baslik: "Aşama 8: Final — Eksiği Bul ve Düzenle (Kahvaltı Planı)",
    metin: "Okul sabahları için hızlı bir kahvaltı önerisi istendi ama gelen yanıt çok dağınık ve uygulanamaz oldu. Prompttaki eksikleri bul ve ustaca yeniden yaz.",
    zayifPrompt: "Bana kahvaltı öner.",
    zayifCevap: "Sabahları avokadolu somonlu kinoa kasesi, ev yapımı granola ve taze sıkılmış detoks suyu hazırlayabilirsiniz... (hazırlaması 45 dakika sürüyor, öğrenci bütçesine ve okul vaktine uygun değil)",
  },
};

// Ön test ve son test görevleri oyun görevlerinden TAMAMEN ayrıdır ve ortaokul düzeyinde eşdeğer çiftlerdir.
export const TEST_GOREVLERI = {
  on: [
    {
      id: "on_1",
      cift: "A",
      baslik: "Görev 1 (Kavram Anlatımı)",
      metin: "Yapay zekâdan sesin katı, sıvı ve gaz ortamlarda nasıl yayıldığını 6. sınıf öğrencisine anlatmasını iste.",
    },
    {
      id: "on_2",
      cift: "B",
      baslik: "Görev 2 (Çalışma Testi)",
      metin: "Yapay zekâdan Kurtuluş Savaşı'nın önemli olayları hakkında 5 soruluk bir çalışma testi hazırlamasını iste.",
    },
    {
      id: "on_3",
      cift: "C",
      baslik: "Görev 3 (Haftalık Plan)",
      metin: "Yapay zekâdan okul sınav haftası için 5 günlük dengeli bir ders tekrar programı oluşturmasını iste.",
    },
  ],
  son: [
    {
      id: "son_1",
      cift: "A'",
      baslik: "Görev 1 (Kavram Anlatımı)",
      metin: "Yapay zekâdan ışığın farklı ortamlarda nasıl kırıldığını 6. sınıf öğrencisine anlatmasını iste.",
    },
    {
      id: "son_2",
      cift: "B'",
      baslik: "Görev 2 (Çalışma Testi)",
      metin: "Yapay zekâdan Coğrafi Keşiflerin sonuçları hakkında 5 soruluk bir çalışma testi hazırlamasını iste.",
    },
    {
      id: "son_3",
      cift: "C'",
      baslik: "Görev 3 (Haftalık Plan)",
      metin: "Yapay zekâdan yaz tatili için 5 günlük dengeli bir kitap okuma ve etkinlik programı oluşturmasını iste.",
    },
  ],
};

export const ROZET_TANIMLARI = {
  ilk_adim: { ad: "İlk Adım", aciklama: "İlk prompt değerlendirmeni tamamladın." },
  rol_ustasi: { ad: "Rol Ustası", aciklama: "Rol kriterinden tam puan (5/5) aldın." },
  kisit_avcisi: { ad: "Kısıt Avcısı", aciklama: "Kısıt kriterinden tam puan (5/5) aldın." },
  asama_gecici: { ad: "Aşama Fatihi", aciklama: "Bir aşamayı geçip yenisini açtın." },
  mukemmeliyetci: { ad: "Mükemmeliyetçi", aciklama: "Bir denemede aktif tüm kriterlerden en az 4 puan aldın." },
  akademi_mezunu: { ad: "Akademi Mezunu", aciklama: "8 aşamanın tamamını başarıyla bitirdin!" },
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
 * ve öğrencinin kilidini açtığı en yüksek aşamayı (1..8) hesaplar.
 */
export function asamaDurumunuHesapla(denemeler) {
  const enIyiPuanlar = {};
  for (const d of denemeler || []) {
    const g = GOREVLER[d.gorev_id];
    if (!g) continue;
    const kriterler = ASAMA_KRITERLERI[g.asama] || ["hedef"];
    const vals = kriterler.map((k) => d[`puan_${k}`]).filter((v) => typeof v === "number");
    if (vals.length === 0) continue;
    const puan = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 20);
    if (!enIyiPuanlar[g.id] || puan > enIyiPuanlar[g.id]) {
      enIyiPuanlar[g.id] = puan;
    }
  }

  let acikAsama = 1;
  for (let i = 1; i <= GECIS_KURALI.toplamAsama; i++) {
    const gid = `g${i}`;
    if ((enIyiPuanlar[gid] || 0) >= GECIS_KURALI.minDenemePuani) {
      acikAsama = Math.min(GECIS_KURALI.toplamAsama + 1, i + 1);
    } else {
      break;
    }
  }

  const tamamlananSayisi = Object.keys(GOREVLER).filter(
    (gid) => (enIyiPuanlar[gid] || 0) >= GECIS_KURALI.minDenemePuani
  ).length;
  const tumuTamam = tamamlananSayisi >= GECIS_KURALI.toplamAsama;
  const basariPuani = Math.round(
    Object.keys(GOREVLER).reduce((acc, gid) => acc + (enIyiPuanlar[gid] || 0), 0) /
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
  if (tumuTamam) ekle("akademi_mezunu");

  const tumuIyi =
    aktifKriterler.length > 0 &&
    aktifKriterler.every((k) => typeof puanlar[k] === "number" && puanlar[k] >= 4);
  if (tumuIyi) ekle("mukemmeliyetci");

  return {
    tumRozetler: Array.from(sahip),
    yeniRozetler: yeniler,
  };
}
