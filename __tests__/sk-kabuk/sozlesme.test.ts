/**
 * A-10 · sözleşme = plan §0.3'ün rayı (iOS `sk_kabuk_sozlesme_guard` Y1/Y2
 * tablosunun RN karşılığı). Tablo iOS nöbetinden BİREBİR kopyalandı; iki
 * kaynak çelişirse plan değişmiştir ve iki nöbet de o gün kırmızı yanar.
 */
import {
  SOZLESME, SK_DUNYALAR, SK_YOLLAR, dilSlug, dunya, kapsananYollar, pilVarsayilani, ray,
} from '../../src/sk/kabuk/sozlesme';

const RAYLAR: Record<string, string[]> = {
  rayFun: ['TERMINAL', 'ARCADE', 'MANIPULATION', 'EVENTS'],
  rayRanked: ['TERMINAL', 'PVP', 'LSA'],
  rayLessons: ['TRAIN', 'LESSONS', 'PATHS', 'MASTERCLASS', 'TRUE MIND', 'TUTORIALS', 'PROGRESS'],
  rayDojo: ['LFA', 'LFA PLAY', 'LFA EQUIPMENT', 'LFA LASER', 'PRACTICE'],
  rayWorkshop: ['KEYBOARD', 'LASER', 'FORGE', 'QUANTUM REFORGE', 'PACKS', 'INVENTORY'],
  rayLegend: ['LEGEND', 'COUNCIL', 'VOTE', 'HALL OF CHAMPIONS'],
  raySignals: ['SIGNAL', 'SIGNAL BOARD', 'ALERTS'],
  raySkAi: ['SK·AI', 'LIVE FLOW', 'TOKEN REPORT'],
  rayPro: ['PRO', 'ACTIVITY', 'ITEM TERMINAL', 'QUANTUM REFORGE', 'INVENTORY', 'LEADERBOARDS', 'WALLET', 'STREAK',
    'DAILY CHALLENGE', 'ACHIEVEMENTS', 'HIGHWAY PASS', 'LIVE EVENTS', 'VIP', 'ORDERS', 'CLASH', 'FIGHT ARENA',
    'MINERIFT', 'BTC FALL', 'SEFER', 'HUNT', 'TME', 'HONEST PART', 'GAMES', 'TUTORIALS', 'SETTINGS', 'NOTIFICATIONS'],
};
const PILLER: Record<string, [string, string][]> = {
  terminal: [['fun', 'FUN'], ['ranked', 'RANKED']],
  train: [['lessons', 'LESSONS'], ['dojo', 'DŌJŌ']],
  keyboard: [['workshop', 'WORKSHOP'], ['legend', 'LEGEND']],
  signal: [['signals', 'SIGNALS'], ['ai', 'SK·AI']],
  pro: [['BTC', 'BTC'], ['ETH', 'ETH'], ['SOL', 'SOL']],
};

test('sayım: 5 dünya · 5 pil · 9 ray · 61 çip · 60 yol', () => {
  expect(SOZLESME.sayim).toEqual({ dunya: 5, pil: 5, ray: 9, cip: 61, yol: 60 });
  expect(SK_DUNYALAR.map(d => d.ad)).toEqual(['terminal', 'train', 'keyboard', 'signal', 'pro']);
  expect(SK_YOLLAR).toHaveLength(60);
  expect(new Set(SK_YOLLAR).size).toBe(60);
});

test('Y1 · dokuz rayın çip adları ve SIRASI plan §0.3 ile birebir', () => {
  for (const [ad, beklenen] of Object.entries(RAYLAR)) {
    expect(SOZLESME.raylar[ad].map(c => c.ad)).toEqual(beklenen);
  }
});

test('Y2 · pil seçenekleri ve anahtarları birebir; ⓘ kimlikleri', () => {
  for (const [ad, beklenen] of Object.entries(PILLER)) {
    expect(dunya(ad as never).pil.secenekler.map(s => [s.anahtar, s.etiket])).toEqual(beklenen);
    expect(pilVarsayilani(ad as never)).toBe(beklenen[0][0]);
  }
  expect(SK_DUNYALAR.map(d => d.pil.bilgiKimligi)).toEqual(['craft.mode', 'pill.mid', 'pill.kb', 'pill.sig', 'pro.market']);
});

test('ray(dünya, pil): pil rayı değiştirir; rayın ilk çipi KÖKTÜR', () => {
  expect(ray('terminal', 'fun').map(c => c.ad)).toEqual(RAYLAR.rayFun);
  expect(ray('terminal', 'ranked').map(c => c.ad)).toEqual(RAYLAR.rayRanked);
  expect(ray('train', 'dojo')[0].ad).toBe('LFA');
  expect(ray('pro', 'ETH').map(c => c.ad)).toEqual(RAYLAR.rayPro);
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
  // İki istisna DÜNYA KÖKÜDÜR (çipi `kok`): Signal · Signals kökü = `signal`,
  // Train · Dōjō kökü = `lfa` (iOS `SKDunyaKoku`). Üçüncü bir istisna KIRMIZI.
  expect([...tum].filter(y => !yolHedefleri.has(y)).sort()).toEqual(['lfa', 'signal']);
  expect(kapsananYollar().size).toBe(58);
});

test('dilSlug iOS `SKDilAnahtari.slug` ile birebir', () => {
  expect(dilSlug('STREAK & QUESTS')).toBe('streak.quests');
  expect(dilSlug('SK·AI')).toBe('sk.ai');
  expect(dilSlug('DŌJŌ')).toBe('dj');
  expect(dilSlug('HALL OF CHAMPIONS')).toBe('hall.of.champions');
  expect(dilSlug('PRO · CRYPTOHIGHWAY')).toBe('pro.cryptohighway');
});

test('inşaatçı notu: `tas` yalnız JSON yükünde, hiçbir dil anahtarında/etikette geçmez', () => {
  const en = require('../../src/sk/kabuk/dil/en.json') as Record<string, string>;
  const taslar = new Set<string>();
  Object.values(SOZLESME.raylar).flat().forEach(c => { if (c.hedef.tur === 'henuzYok') taslar.add(c.hedef.tas); });
  expect(taslar.size).toBeGreaterThan(0);
  for (const v of Object.values(en)) for (const t of taslar) expect(v.includes(t)).toBe(false);
});
