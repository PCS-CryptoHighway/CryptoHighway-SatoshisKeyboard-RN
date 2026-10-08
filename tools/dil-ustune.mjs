/**
 * DİL ÜSTÜNE YAZMA (2026-10-07) — RN'in iOS'tan ÖNCE uyguladığı ad/rol KARAR'ları.
 * Dar ve kendiliğinden kapanır; açık istisnalar tablosu `DURUM.md`de.
 *
 * Dil tabloları iOS'tan ÜRETİLİR (elle düzenlenmez). iOS bir KARAR'ı henüz
 * uygulamadıysa üretici, iOS'tan kurduğu tabloya burayı uygular. Her satır
 * `[eski, yeni]` parçası: iOS değeri `eski`yi taşıyorsa `yeni` yazılır.
 *   · iOS değeri artık `yeni`yi taşıyor ve `eski` yok → 🔴 KAPANDI: satırı sil.
 *   · iOS değeri ikisini de taşımıyor → 🔴 ÇAPA KAYBOLDU: iOS metni değişti, satırı yeniden ölç.
 *   · anahtar tabloda yok → 🔴.
 * Böylece üstüne yazma iOS'la ayrışmayı saklayamaz; yalnız bilinen tek farkı taşır.
 *
 * Dayanaklar: plan §0.3 satır 31 (slogan) · DERSLER KARAR 60 (Daily Streak) ·
 * KARAR 64 (CH 1.3 "seri" = Streak; Sefer penceresi `currentStreak` okur —
 * Server `features/sefer/sefer.service.ts` `seriGun: currentStreak`) · KARAR 65
 * (Daily Operation · Günlük Operasyon).
 */

export const USTUNE = {
  // KAPANDI 10-08, iOS 59799879: rehber (onboarding.s1.position · streak.tut.streak.1) ·
  // ilerleme (6) · defterler (4) · kabuk (2) · uyanis (1) · sefer (3) — iOS kararları uyguladı.
  sefer: {
    'sefer.a11y.returned': { tr: ['Kademe, seri ve sıralamadan', 'Kademe, Streak ve sıralamadan'] }, // 64
    'hunt.slot.streak': { tr: ['SERİ HEDEFİ', 'STREAK HEDEFİ'] }, // 64 (EN STREAK MARK)
    // Denetim 10-08 (b): kaynak currentStreak; EN "chain" CH'de zincir sayacı. iOS sk-streak-chain 55e5338e.
    'sefer.road.opens': { en: ['of the chain', 'of your streak'] },
    'sefer.slot.1.opens': { en: ['Open on your first day of the chain', 'Open on the first day of your streak'] },
    'sefer.breakdown.streak': { tr: ['SERİ', 'STREAK'] }, // 64 (EN STREAK)
  },
  // KARAR 62 b·c (RN-abonelik-dil 10-08): çarpan = sayı + ASCII x, sonda; × ve önde x yok;
  // TR ondalık virgül. Yeni metin iOS `sk-k6-birlesim-4` dizeleriyle BAYT EŞİT (I-K6-7);
  // iOS `sk`ye birleşince her satır KAPANDI diye kırmızıya düşer → sil.
  uyanis: {
    'uyanis.arcade.kat': { en: ['×%@', '%@'], tr: ['×%@', '%@'] }, // %@ = carpanMetni ("1.50x")
    'uyanis.kimlik.klavye.alt': { tr: ['1.0x', '1,0x'] },
  },
  magaza: {
    'purchase.starter.item2': { tr: ['3×', '3x'] },
    'purchase.starter.item3': { tr: ['3×', '3x'] },
  },
  sezon: {
    'highway.earn.cap': { en: ['×%d', '%dx'], tr: ['×%d', '%dx'] },
    'highway.earn.double': { en: ['2×', '2x'], tr: ['2×', '2x'] },
  },
  salon: {
    'fight.bout.bestChain': { en: ['×%d', '%dx'], tr: ['×%d', '%dx'] },
  },
  ilerleme: {
    'daily.ch.rewardScale': { en: ['×%@', '%@'], tr: ['×%@', '%@'] }, // %@ = carpanMetni
  },
  defterler: {
    'dayLedger.cap.counts': { en: ['×2', '2x'], tr: ['×2', '2x'] },
  },
  rehber: {
    'lfa.tut.mech.multi.d': { en: ['×60', '60x'], tr: ['×60', '60x'] },
    'lfa.tut.mech.odds.d': { en: ['×60', '60x'], tr: ['×60', '60x'] },
    'subsTut.basic.f4': { en: ['1×', '1x'], tr: ['1×', '1x'] },
    'subsTut.premium.f5': { en: ['1×', '1x'], tr: ['1×', '1x'] },
    'subsTut.pro.f5': { en: ['1×', '1x'], tr: ['1×', '1x'] },
    'subsTut.pro.m5': { en: ['1×', '1x'], tr: ['1×', '1x'] },
    'subsTut.ultimate.f5': { en: ['1×', '1x'], tr: ['1×', '1x'] },
    'subsTut.ultimate.m5': { en: ['1×', '1x'], tr: ['1×', '1x'] },
  },
};

/**
 * `tablolar` = { en: {...}, tr: {...} } (yerinde değişir). Döner: 🔴 iletileri
 * (boşsa temiz). Üretici iletileri basar ve `--dogrula`da kırmızıya düşer.
 */
export const ustuneUygula = (ad, tablolar) => {
  const sorun = [];
  for (const [anahtar, diller] of Object.entries(USTUNE[ad] ?? {})) {
    const durum = [];
    for (const [dil, [eski, yeni]] of Object.entries(diller)) {
      const t = tablolar[dil];
      if (!t || !(anahtar in t)) {
        sorun.push(`🔴 dil-ustune ${ad}/${dil}: "${anahtar}" tabloda yok`);
        continue;
      }
      const deger = t[anahtar];
      if (deger.includes(eski)) {
        t[anahtar] = deger.replace(eski, yeni);
        durum.push('acik');
      } else if (deger.includes(yeni)) durum.push('kapali');
      else {
        sorun.push(`🔴 dil-ustune ${ad}/${dil}: "${anahtar}" çapası kayboldu — iOS metni değişti, yeniden ölç`);
        durum.push('kayip');
      }
    }
    if (durum.length && durum.every(d => d === 'kapali')) {
      sorun.push(`🔴 dil-ustune ${ad}: "${anahtar}" KAPANDI — iOS kararı uyguladı, tools/dil-ustune.mjs'den sil`);
    }
  }
  return sorun;
};
