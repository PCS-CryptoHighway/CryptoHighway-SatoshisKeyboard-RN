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
const SLOGAN_EN = 'Live Data · Virtual Money · Real Discipline';
const SLOGAN_TR = 'Canlı Veri · Sanal Para · Gerçek Disiplin';
const STREAK_TUT = {
  en: ['one daily challenge → streak +1', 'one Daily Operation → streak +1'],
  tr: ['bir günlük görev → Streak +1', 'bir Günlük Operasyon → Streak +1'],
};

export const USTUNE = {
  rehber: {
    'onboarding.s1.position': {
      en: ['Real prices. Virtual money. Real discipline.', SLOGAN_EN],
      tr: ['Gerçek fiyatlar. Sanal para. Gerçek disiplin.', SLOGAN_TR],
    },
    'streak.tut.streak.1': STREAK_TUT, // KARAR 65
  },
  ilerleme: {
    'streak.tut.streak.1': STREAK_TUT, // KARAR 65
    'page.dailyChallenge': { en: ['Daily Challenge', 'Daily Operation'], tr: ['Günlük Görev', 'Günlük Operasyon'] }, // 65
    'chrome.dailyChallenge': { en: ['Daily Challenge', 'Daily Operation'], tr: ['Günlük Meydan Okuma', 'Günlük Operasyon'] }, // 65
    'daily.claim.title': { tr: ['Günlük Görev Tamam', 'Günlük Operasyon Tamam'] }, // 65
    'daily.claim.body.first': {
      en: ['First daily challenge claimed', 'First Daily Operation claimed'],
      tr: ['İlk günlük meydan alındı', 'İlk Günlük Operasyon alındı'],
    }, // 65
    'road.ceremony.sealed': { tr: ['Seri kırılsa bile', 'Streak kırılsa bile'] }, // 64
  },
  defterler: {
    'dayLedger.calendar.missed': { tr: ['Serin birden yeniden başladı.', "Streak'in birden yeniden başladı."] }, // 64
    'dayLedger.day.closed': { tr: ['en uzun seri,', 'en uzun Streak,'] }, // 64
    'dayLedger.row.kalici.enUzunSeri': { tr: ['En uzun seri', 'En uzun Streak'] }, // 64
    'whatRemains.a11y.counter.LONGEST_WATCH': { tr: ['seri kırılsa da', 'Streak kırılsa da'] }, // 64
  },
  sefer: {
    'hunt.slot.streak.opens': { tr: ['günlük seride açılır', "günlük Streak'te açılır"] }, // 64
    'sefer.a11y.returned': { tr: ['Kademe, seri ve sıralamadan', 'Kademe, Streak ve sıralamadan'] }, // 64
    'sefer.road.opens': { tr: ['Serinin %d. gününde', "Streak'in %d. gününde"] }, // 64 (c): kaynak currentStreak
    'sefer.slot.1.opens': { tr: ['Serinin ilk gününde', "Streak'in ilk gününde"] }, // 64 (c)
    'hunt.slot.streak': { tr: ['SERİ HEDEFİ', 'STREAK HEDEFİ'] }, // 64 (EN STREAK MARK)
    'sefer.breakdown.streak': { tr: ['SERİ', 'STREAK'] }, // 64 (EN STREAK)
  },
  kabuk: {
    // 65: çip kısa ad, çekmece tam ad (rota `dailyChallenge` kod adı kalır).
    'sk.cip.daily.challenge': { en: ['DAILY CHALLENGE', 'DAILY OP'], tr: ['GÜNLÜK MEYDAN', 'GÜNLÜK OP'] },
    'sk.cekmece.daily.challenge': { en: ['DAILY CHALLENGE', 'DAILY OPERATION'], tr: ['GÜNLÜK MEYDAN', 'GÜNLÜK OPERASYON'] },
  },
  uyanis: {
    'uyanis.arcade.seri': { tr: ['Günlük Seri başladı', 'Daily Streak başladı'] }, // 60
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
