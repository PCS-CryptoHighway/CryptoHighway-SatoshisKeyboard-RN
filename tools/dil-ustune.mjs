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
 * (Daily Operation · Günlük Operasyon) · KARAR 59 n (board rolü: tablo · pano · skor tablosu).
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
    // KARAR 59 n (RN-tr-pano 10-08; Server Blok 71): leaderboard → tablo, görev panosu → pano.
    // Yeni metin iOS b6 aebde296 Hunt.strings ile BAYT EŞİT; iOS `sk`ye inince KAPANDI → sil.
    'hunt.compass.board': { tr: ['Günlük tahta ilk', 'Günlük tablo ilk'] },
    'hunt.compass.unranked': {
      tr: ['Günlük tahtada değilsin. Tek temiz zincir seni tahtaya yazar.', 'Günlük tabloda değilsin. Tek temiz zincir seni tabloya yazar.'],
    },
    'hunt.distance.inRange.board': { tr: ['Günlük tahta 00:00', 'Günlük tablo 00:00'] },
    'hunt.drill.empty': { tr: ['Görev tahtası', 'Görev panosu'] }, // EN "board of quests" = görev panosu
    'hunt.lean.body': { tr: ['Tahta sana', 'Tablo sana'] },
    'hunt.lean.header': { tr: ['TAHTA EĞİMİ', 'TABLO EĞİMİ'] },
    'hunt.notify.inRange.board': { tr: ['günlük tahtanın', 'günlük tablonun'] },
    'hunt.slot.board': { tr: ['TAHTA HEDEFİ', 'TABLO HEDEFİ'] },
    'hunt.slot.board.opens': { tr: ['Aylık tahtayı', 'Aylık tabloyu'] },
  },
  // KARAR 59 n (RN-tr-pano 10-08): çekmece BOARDS → TABLOLAR (59 n metni; LEADERBOARDS LİDERLİK TABLOLARI zaten).
  // iOS b6 aebde296 ve Server Blok 71 `cekmece.json` hâlâ PANOLAR → iOS/Server uygulayınca KAPANDI → sil.
  kabuk: {
    'sk.cekmece.boards': { tr: ['PANOLAR', 'TABLOLAR'] },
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
    // KARAR 59 n (RN-tr-pano 10-08): TR'de leaderboard anlamında "Leaderboard" 0 → liderlik tablosu (iOS b6 aebde296 bayt eşit).
    'vip.guardrail': { tr: ['Leaderboard skorları', 'Liderlik tablosu skorları'] },
    'vip.perk.frame': { tr: ['Leaderboard çerçevesi', 'Liderlik tablosu çerçevesi'] },
    'highway.earn.cap': { en: ['×%d', '%dx'], tr: ['×%d', '%dx'] },
    'highway.earn.double': { en: ['2×', '2x'], tr: ['2×', '2x'] },
  },
  salon: {
    'fight.bout.bestChain': { en: ['×%d', '%dx'], tr: ['×%d', '%dx'] },
  },
  ilerleme: {
    'daily.ch.rewardScale': { en: ['×%@', '%@'], tr: ['×%@', '%@'] }, // %@ = carpanMetni
    // KARAR 59 n (RN-tr-pano 10-08; Server Blok 71 rol ölçümü): Daily Challenge "board" =
    // görev panosu (sıralama yok) → pano. Metin Server DURUM'daki iOS devriyle aynı.
    'daily.ch.subtitle': { tr: ['Tahta herkes için aynı.', 'Pano herkes için aynı.'] },
  },
  defterler: {
    'dayLedger.cap.counts': { en: ['×2', '2x'], tr: ['×2', '2x'] },
    // KARAR 59 n (RN-tr-pano 10-08): scoreboard → skor tablosu, leaderboard → tablo.
    // Yeni metin iOS b6 aebde296 DayLedger/Kanit/Sicil.strings ile BAYT EŞİT.
    'dayLedger.lore': {
      tr: ['Defter bir skor tahtası değildir. Skor tahtası herkese', 'Defter bir skor tablosu değildir. Skor tablosu herkese'],
    },
    'kanit.channel.forge': { tr: ['TAHTA ÖDÜLÜ', 'TABLO ÖDÜLÜ'] },
    'kanit.cond.seal': { tr: ['Kapanışta tahtada ol', 'Kapanışta tabloda ol'] },
    'kanit.gate.board': { tr: ['TAHTAYA BAK', 'TABLOYA BAK'] },
    'kanit.rule.seal': { tr: ['Dönem kapanırken tahtada ol.', 'Dönem kapanırken tabloda ol.'] },
    'sicil.gate.board': { tr: ['TAHTAYA BAK', 'TABLOYA BAK'] },
    'sicil.rule.rank': { tr: ['Tahtanın dilimine gir', 'Tablonun dilimine gir'] },
  },
  rehber: {
    'lfa.tut.mech.rank.t': { tr: ["Leaderboard'da Tırmandırır", 'Liderlik Tablosunda Tırmandırır'] }, // 59 n (iOS b6 aebde296)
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
 * KARAR 69 b·c (RN-kombo 10-08; 59 d): TR mekanik söz **kombo** — sayaç, cümle, ⓘ,
 * KOMBO KADEMESİ, Kombo Merdiveni, "+1 kombo". Tablo geneli: TR değerdeki her
 * combo / Combo / COMBO → kombo / Kombo / KOMBO; "kombo" artık Türkçe söz, ek önündeki
 * kesme kalkar (combo'yu → komboyu). İstisna 69 a: merdiven basamak unvanı
 * (`◇  COMBO  ◇`, `◇  HIGH COMBO  ◇`) iki dilde EN, dokunulmaz. EN değişmez, kod adı değişmez.
 * iOS TR'si bir tabloda artık combo taşımıyorsa → 🔴 KAPANDI: tabloyu listeden sil.
 */
export const KOMBO_TABLOLARI = ['ayarlar', 'defterler', 'ilerleme', 'lonca', 'magaza', 'rehber', 'salon'];
const KOMBO_UNVAN = /[◇✦]\s+(?:HIGH )?COMBO\s+[◇✦]/g;
export const trKombo = metin => {
  const korunan = [];
  const ara = metin.replace(KOMBO_UNVAN, m => `\u0000${korunan.push(m) - 1}\u0000`);
  return ara
    .replace(/COMBO/g, 'KOMBO')
    .replace(/Combo/g, 'Kombo')
    .replace(/combo/g, 'kombo')
    .replace(/(kombo|KOMBO)'(?=[a-zçğıöşüA-ZÇĞİÖŞÜ])/gi, '$1')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => korunan[Number(i)]);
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
  if (KOMBO_TABLOLARI.includes(ad) && tablolar.tr) {
    let degisen = 0;
    for (const [anahtar, deger] of Object.entries(tablolar.tr)) {
      const yeni = trKombo(deger);
      if (yeni !== deger) {
        tablolar.tr[anahtar] = yeni;
        degisen += 1;
      }
    }
    if (degisen === 0) {
      sorun.push(`🔴 dil-ustune ${ad}/tr: KARAR 69 kombo KAPANDI — iOS TR'de combo kalmadı, KOMBO_TABLOLARI'ndan sil`);
    }
  }
  return sorun;
};
