/**
 * A-10 · sözleşme = plan §0.3'ün rayı (iOS `sk_kabuk_sozlesme_guard` Y1/Y2/
 * Y7/Y7b/Y8 tablolarının RN karşılığı). Tablolar iOS nöbetinden BİREBİR
 * kopyalandı (iOS `sk` @ abf0592b, sk-kabuk2 2026-09-30); iki kaynak
 * çelişirse plan değişmiştir ve iki nöbet de o gün kırmızı yanar.
 */
import {
  PRO_COINLER, SOZLESME, SK_DUNYALAR, SK_YOLLAR, dilSlug, dunya, dunyaPili, icindeAcilir, kapsananYollar,
  pilSecenegiMi, pilVarsayilani, proCoinBul, ray, yolAdi,
} from '../../src/sk/kabuk/sozlesme';

const RAYLAR: Record<string, string[]> = {
  rayFun: ['TERMINAL', 'ARCADE', 'MANIPULATION', 'EVENTS'],
  rayRanked: ['TERMINAL', 'PVP', 'LSA'],
  rayLessons: ['TRAIN', 'LESSONS', 'PATHS', 'MASTERCLASS', 'TRUE MIND', 'TUTORIALS', 'PROGRESS'],
  rayDojo: ['LFA', 'LFA PLAY', 'LFA EQUIPMENT', 'LFA LASER', 'PRACTICE'],
  // M2 D1 (h.29 tek giriş · T18): FORGE çipi QUANTUM REFORGE'a birleşti.
  rayWorkshop: ['KEYBOARD', 'LASER', 'QUANTUM REFORGE', 'PACKS', 'INVENTORY'],
  rayLegend: ['LEGEND', 'COUNCIL', 'VOTE', 'HALL OF CHAMPIONS'],
  raySignals: ['SIGNAL', 'SIGNAL BOARD', 'ALERTS'],
  raySkAi: ['SK·AI', 'LIVE FLOW', 'TOKEN REPORT'],
  rayPro: ['PRO', 'ACTIVITY', 'ITEM TERMINAL', 'QUANTUM REFORGE', 'INVENTORY', 'LEADERBOARDS', 'WALLET', 'STREAK',
    'DAILY CHALLENGE', 'ACHIEVEMENTS', 'HIGHWAY PASS', 'LIVE EVENTS', 'VIP', 'ORDERS', 'CLASH', 'FIGHT ARENA',
    'MINERIFT', 'BTC FALL', 'SEFER', 'HUNT', 'TRUE MIND', 'HONEST PART', 'GAMES', 'TUTORIALS', 'SETTINGS', 'NOTIFICATIONS'],
};
/** iOS Y7 · Y7b · Y8 — M2/M3/M4 çiplerinin GİTTİĞİ yer (henuzYok'a geri düşerse KIRMIZI). */
const VARISLAR: Record<string, Record<string, string>> = {
  rayFun: { ARCADE: 'arcade', MANIPULATION: 'manipulation', EVENTS: 'events' },
  rayLegend: { COUNCIL: 'council', VOTE: 'vote', 'HALL OF CHAMPIONS': 'hallOfChampions' },
  rayRanked: { PVP: 'arenaDuel', LSA: 'lsa' },
  rayWorkshop: { LASER: 'laser', 'QUANTUM REFORGE': 'quantumForge', PACKS: 'skPacks' },
  rayPro: { 'BTC FALL': 'btcFall', 'TRUE MIND': 'trueMind' },
  rayLessons: { 'TRUE MIND': 'trueMind' },
};
/** iOS `SKCekmeceIcerigi.skFazlasi` — on bir satırın on biri de bir yola gider.
 *  D-a (iOS 58be9bb5, KARAR 65 c): "STREAK & QUESTS" ikiye — STREAK → streakHub · DAILY QUESTS → dailyQuests.
 *  sk-streak-anatomi (iOS 9a1a34fe, plan K1): STREAK → skStreak (SK'nin kendi sayfası); Pro rayı STREAK streakHub'da. */
const SK_FAZLASI: [string, string][] = [
  ['LFK', 'lfk'], ['TOKEN LAUNCH', 'tokenLaunch'], ['PVP ROYALE', 'arenaRoyale'], ['MERGE FALL', 'mergeFall'],
  ['BOARDS', 'skBoards'], ['STREAK', 'skStreak'], ['DAILY QUESTS', 'dailyQuests'], ['INVITE & GIFT', 'inviteGift'],
  ['TRANSPARENCY', 'transparency'], ['SK WALLET', 'wallet'], ['SK INVENTORY', 'inventory'],
];
const PILLER: Record<string, [string, string][]> = {
  terminal: [['fun', 'FUN'], ['ranked', 'RANKED']],
  train: [['lessons', 'LESSONS'], ['dojo', 'DŌJŌ']],
  keyboard: [['workshop', 'WORKSHOP'], ['legend', 'LEGEND']],
  signal: [['signals', 'SIGNALS'], ['ai', 'SK·AI']],
  // Sabit giriş = açılış coin'inin piyasa pili (iOS `pil` → `proPili(coin: BTC)`).
  pro: [['BTC', 'BTC']],
};
/** iOS PILLER["pro"] — `proPiyasalari` coin sırasıyla düzleştirilmiş (M1-E · E-2). */
const PRO_PIYASA_DUZ: [string, string][] = [['BTC', 'BTC'], ['ETH', 'ETH'], ['PAXG', 'PAXG'], ['SOL', 'SOL'], ['KEY', 'KEY']];

test('sayım: 5 dünya · 5 pil · 9 ray · 60 çip · 91 yol', () => {
  // iOS a8bb2aa0 (I4-K2): +6 kabuk 2 yolu (skEnvanter · skBoards · skUyarilar · skAkis · skJeton · skSinyalTahtasi).
  // iOS sk-k6-birlesim-6 56e37b73: 84 + D-a `dailyQuests` + 4 K6 Train kökü = 89;
  // iOS b814c396 (sk-streak-anatomi 9a1a34fe): + `skStreak` = 90.
  // iOS sk-x151-lisans (X151): + `openSourceLicenses` (çekmece LICENSES) = 91.
  expect(SOZLESME.sayim).toEqual({ dunya: 5, pil: 5, ray: 9, cip: 60, yol: 91 });
  expect(SK_DUNYALAR.map(d => d.ad)).toEqual(['terminal', 'train', 'keyboard', 'signal', 'pro']);
  expect(SK_YOLLAR).toHaveLength(91);
  expect(new Set(SK_YOLLAR).size).toBe(91);
  expect(SK_YOLLAR).toContain('dailyQuests');
});

test('Y7 · Y7b · Y8 · M2/M3/M4 çipleri kendi yollarına gider; çekmecenin SK fazlası da', () => {
  for (const [rayAdi, tablo] of Object.entries(VARISLAR)) {
    for (const [ad, yol] of Object.entries(tablo)) {
      expect(SOZLESME.raylar[rayAdi].find(c => c.ad === ad)?.hedef).toEqual({ tur: 'yol', yol });
    }
  }
  expect(SOZLESME.raylar.rayLegend[0].hedef).toEqual({ tur: 'kok' });
  // I4-K2: LIVE FLOW ve TOKEN REPORT kendi sayfaları (M0 `sig-flow` / `sig-token`); SIGNAL BOARD · ALERTS da.
  expect(SOZLESME.raylar.raySkAi.map(c => (c.hedef.tur === 'yol' ? c.hedef.yol : c.hedef.tur))).toEqual(['kok', 'skAkis', 'skJeton']);
  expect(SOZLESME.raylar.raySignals.map(c => (c.hedef.tur === 'yol' ? c.hedef.yol : c.hedef.tur))).toEqual(['kok', 'skSinyalTahtasi', 'skUyarilar']);
  expect(SOZLESME.cekmece.skFazlasi.map(c => [c.ad, c.hedef.tur === 'yol' ? c.hedef.yol : c.hedef.tur])).toEqual(SK_FAZLASI);
});

test('Pro piyasa pili: coin → piyasalar; piyasa → coin; döngü BTC → ETH → SOL', () => {
  expect(SOZLESME.proPiyasalari.flatMap(p => p.piyasalar.map(s => [s.anahtar, s.etiket]))).toEqual(PRO_PIYASA_DUZ);
  expect(PRO_COINLER).toEqual(['BTC', 'ETH', 'SOL']);
  expect(dunyaPili('pro', 'ETH').secenekler.map(s => s.anahtar)).toEqual(['ETH', 'PAXG']);
  expect(dunyaPili('pro', 'SOL').secenekler.map(s => s.anahtar)).toEqual(['SOL', 'KEY']);
  expect(dunyaPili('pro', 'uydurma').secenekler.map(s => s.anahtar)).toEqual(['BTC']);
  expect(dunyaPili('pro', 'SOL').bilgiKimligi).toBe('pro.market');
  expect(proCoinBul('PAXG')).toBe('ETH');
  expect(proCoinBul('KEY')).toBe('SOL');
  expect(proCoinBul('DOGE')).toBeUndefined();
  expect(pilSecenegiMi('pro', 'PAXG')).toBe(true);
  expect(dunyaPili('train', 'ETH')).toBe(dunya('train').pil);
});

test('SKRayKoku: dünya içinde açılan küme — M3 altı · M4 dört · CH ekranları; çekmece-yalnızlar YOK', () => {
  expect(SOZLESME.icerideAcilanlar.m3).toEqual(['arcade', 'manipulation', 'events', 'council', 'vote', 'hallOfChampions']);
  expect(SOZLESME.icerideAcilanlar.m4).toEqual(['arenaDuel', 'lsa', 'laser', 'btcFall']);
  // I4-K2 (iOS a8bb2aa0): dört kabuk 2 sayfası dünya içinde; BOARDS çekmeceden itilir, envanter kök.
  expect(SOZLESME.icerideAcilanlar.kabuk2).toEqual(['skSinyalTahtasi', 'skUyarilar', 'skAkis', 'skJeton']);
  for (const y of SOZLESME.icerideAcilanlar.kabuk2) expect(icindeAcilir(y)).toBe(true);
  // K6 Train (iOS birlesim-6): Train · Lessons rayının dört çipi dünya içinde açılır (RN'de boş kök).
  expect(SOZLESME.icerideAcilanlar.train).toEqual(['trainDersler', 'trainYollar', 'trainUstalik', 'trainIlerleme']);
  for (const y of SOZLESME.icerideAcilanlar.train) expect(icindeAcilir(y)).toBe(true);
  // D-a: DAILY QUESTS iOS'ta Activity (CH ekranı) içinde açılır; STREAK çekmeceden itilir.
  expect(icindeAcilir('dailyQuests')).toBe(true);
  for (const y of ['skBoards', 'skEnvanter']) expect(icindeAcilir(y)).toBe(false);
  for (const y of ['activity', 'streakHub', 'trueMind', 'skPacks', 'lfaPlay']) expect(icindeAcilir(y)).toBe(true);
  // Çekmece satırları itilir (iOS: `SKItilenKabuk`).
  for (const y of ['lfk', 'arenaRoyale', 'mergeFall', 'tokenLaunch', 'packs', 'profile']) expect(icindeAcilir(y)).toBe(false);
});

test('yolAdi: boş kök başlığı çipin/satırın KENDİ anahtarından (ikinci ad doğmaz)', () => {
  expect(yolAdi('council')).toEqual({ ad: 'COUNCIL', dilAnahtari: 'sk.cip.council' });
  expect(yolAdi('arenaDuel')).toEqual({ ad: 'PVP', dilAnahtari: 'sk.cip.pvp' });
  expect(yolAdi('lfk')).toEqual({ ad: 'LFK', dilAnahtari: 'sk.cekmece.lfk' });
  expect(yolAdi('arenaRoyale')).toEqual({ ad: 'PVP ROYALE', dilAnahtari: 'sk.cekmece.pvp.royale' });
  // Dünya kökleri çipsizdir (başlığı SK üst çubuğu taşır): lfa · signal · skEnvanter (I4-K2).
  for (const y of SK_YOLLAR) if (!['lfa', 'signal', 'skEnvanter'].includes(y)) expect(yolAdi(y)).toBeDefined();
});

test('Y1 · dokuz rayın çip adları ve SIRASI plan §0.3 ile birebir', () => {
  for (const [ad, beklenen] of Object.entries(RAYLAR)) {
    expect(SOZLESME.raylar[ad].map(c => c.ad)).toEqual(beklenen);
  }
});

test('Y2 · pil seçenekleri ve anahtarları birebir; ⓘ kimlikleri', () => {
  for (const [ad, beklenen] of Object.entries(PILLER)) {
    expect(dunya(ad as never).pil.secenekler.map(s => [s.anahtar, s.etiket])).toEqual(beklenen);
    // I4-K2 (KARAR 16): Train'in varsayılanı AÇIKÇA DŌJŌ; ötekiler ilk seçenek.
    expect(pilVarsayilani(ad as never)).toBe(ad === 'train' ? 'dojo' : beklenen[0][0]);
  }
  expect(SK_DUNYALAR.map(d => d.pil.bilgiKimligi)).toEqual(['craft.mode', 'pill.mid', 'pill.kb', 'pill.sig', 'pro.market']);
});

test('ray(dünya, pil): pil rayı değiştirir; rayın ilk çipi KÖKTÜR', () => {
  expect(ray('terminal', 'fun').map(c => c.ad)).toEqual(RAYLAR.rayFun);
  expect(ray('terminal', 'ranked').map(c => c.ad)).toEqual(RAYLAR.rayRanked);
  expect(ray('train', 'dojo')[0].ad).toBe('LFA');
  expect(ray('pro', 'PAXG').map(c => c.ad)).toEqual(RAYLAR.rayPro);
  for (const d of SK_DUNYALAR) {
    for (const s of d.pil.secenekler) expect(ray(d.ad, s.anahtar)[0].hedef).toEqual({ tur: 'kok' });
  }
});

test('Y3 · kendi tuşu: Pro coin döngüsü, ötekiler tepeye çık + yenile; çekmece vakası YOK', () => {
  expect(SK_DUNYALAR.map(d => d.kendiTusu)).toEqual(['tepeYenile', 'tepeYenile', 'tepeYenile', 'tepeYenile', 'coinDongusu']);
});

test('her `yol` hedefi SKYol listesinde; çekmece + raylar bütün `yol` hedeflerini kapsar', () => {
  const tum = new Set(SK_YOLLAR);
  const yolHedefleri = new Set<string>();
  const topla = (c: { hedef: { tur: string; yol?: string } }) => {
    if (c.hedef.tur === 'yol') {
      expect(tum.has(c.hedef.yol!)).toBe(true);
      yolHedefleri.add(c.hedef.yol!);
    }
  };
  Object.values(SOZLESME.raylar).forEach(r => r.forEach(topla));
  SOZLESME.cekmece.skFazlasi.forEach(topla);
  SOZLESME.cekmece.bolumler.forEach(b => b.satirlar.forEach(topla));
  // iOS `sk_cekmece_kapsami_guard`: her SKYol ya bir rayda ya çekmecede.
  // Üç istisna DÜNYA KÖKÜDÜR (çipi `kok`): Signal · Signals kökü = `signal`,
  // Train · Dōjō kökü = `lfa`, Keyboard · Workshop kökü = `skEnvanter` (iOS
  // `SKDunyaKoku`, I4-K2). Dördüncü bir istisna KIRMIZI.
  expect([...tum].filter(y => !yolHedefleri.has(y)).sort()).toEqual(['lfa', 'signal', 'skEnvanter']);
  // iOS `kapsananYollar` raylar + bölümler (SK fazlası hariç): 90 − 12 = 78
  // (3 dünya kökü + yalnız SK fazlasında duran 9 yol — sk-streak-anatomi: skStreak da yalnız SK fazlasında; — D-a: dailyQuests de yalnız SK fazlasında;
  // I4-K2: +4 ray sayfası, BOARDS → skBoards; K6: +4 Train kökü rayda). X151: +LICENSES bölüm satırı → 91 − 12 = 79.
  expect(kapsananYollar().size).toBe(79);
});

test('dilSlug iOS `SKDilAnahtari.slug` ile birebir', () => {
  expect(dilSlug('STREAK & QUESTS')).toBe('streak.quests');
  expect(dilSlug('DAILY QUESTS')).toBe('daily.quests');
  expect(dilSlug('SK·AI')).toBe('sk.ai');
  expect(dilSlug('DŌJŌ')).toBe('dj');
  expect(dilSlug('HALL OF CHAMPIONS')).toBe('hall.of.champions');
  expect(dilSlug('PRO · CRYPTOHIGHWAY')).toBe('pro.cryptohighway');
});

test('inşaatçı notu: `tas` yalnız JSON yükünde, hiçbir dil anahtarında/etikette geçmez', () => {
  const en = require('../../src/sk/kabuk/dil/en.json') as Record<string, string>;
  const taslar = new Set<string>();
  Object.values(SOZLESME.raylar).flat().forEach(c => { if (c.hedef.tur === 'henuzYok') taslar.add(c.hedef.tas); });
  // K6 Train (iOS birlesim-6): son dört `henuzYok` çipi (Train · Lessons) yola geçti → bugün 0 taş.
  // Kural kalır: bir çip `henuzYok`a dönerse taşı hiçbir dil anahtarında geçmez.
  expect(taslar.size).toBe(0);
  for (const v of Object.values(en)) for (const t of taslar) expect(v.includes(t)).toBe(false);
});
