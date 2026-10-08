/**
 * A-23 · Rehber içeriği iOS'la BİREBİR mi — ölçüm, el iddiası değil.
 *
 * `dil/ios-ekranlar.json` iOS ekran dosyalarından ÇIKARILDI (`dil/uret.mjs`,
 * iOS `sk` @ 61f9f620). Her RN ekranının içerik tablosundaki anahtar kümesi o
 * listeyle birebir: iOS'a satır eklenirse burada eksik kalan anahtar kırmızı.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({ useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) } }));

import en from '../../src/sk/ekranlar/rehber/dil/en.json';
import tr from '../../src/sk/ekranlar/rehber/dil/tr.json';
import iosEkranlar from '../../src/sk/ekranlar/rehber/dil/ios-ekranlar.json';
import { anahtarMi } from '../../src/sk/ekranlar/rehber/dil';
import {
  ABONELIK,
  FORGE,
  HUB,
  KADEME,
  KOMBO_BASAMAKLARI,
  LFA,
  LFA_MODLARI,
  LFA_MOD_GRUPLARI,
  LFA_MOD_SECIM_BASLIGI,
  ONBOARDING,
  SERI,
  SERI_ESIKLERI,
  basamakEtiketi,
  komboBasamagi,
} from '../../src/sk/ekranlar/rehber/icerik';
import { ikonVarMi } from '../../src/sk/ekranlar/rehber/ikon';
import { RENK_ADLARI } from '../../src/sk/ekranlar/rehber/renk';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';

const EKRANLAR: Record<string, unknown> = {
  hub: HUB,
  lfaMod: { LFA_MODLARI, LFA_MOD_GRUPLARI, LFA_MOD_SECIM_BASLIGI },
  forge: FORGE,
  abonelik: ABONELIK,
  kademe: KADEME,
  lfa: LFA,
  seri: SERI,
  onboarding: ONBOARDING,
};

/** Nesne ağacında: anahtarlar · `ikon`/`motif`/`sembol` adları · renk alanları. */
const yuru = (o: unknown, f: (x: unknown, alan?: string) => void, alan?: string) => {
  f(o, alan);
  if (anahtarMi(o)) return;
  if (Array.isArray(o)) o.forEach(x => yuru(x, f, alan));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => yuru(v, f, k));
};
const anahtarlar = (o: unknown) => {
  const s = new Set<string>();
  yuru(o, x => anahtarMi(x) && s.add(x.a));
  return [...s].sort();
};

test('her ekranın anahtar kümesi iOS dosyasındakiyle BİREBİR (8 ekran)', () => {
  expect(Object.keys(EKRANLAR).sort()).toEqual(Object.keys(iosEkranlar).sort());
  for (const [ekran, icerik] of Object.entries(EKRANLAR)) {
    expect({ ekran, anahtarlar: anahtarlar(icerik) }).toEqual({ ekran, anahtarlar: (iosEkranlar as Record<string, string[]>)[ekran] });
  }
});

test('dil tablosu: her anahtar EN ve TR\'de var; tablo fazlası yok', () => {
  const hepsi = [...new Set(Object.values(iosEkranlar as Record<string, string[]>).flat())].sort();
  expect(Object.keys(en).sort()).toEqual(hepsi);
  expect(Object.keys(tr).sort()).toEqual(hepsi);
  // 314 → 316 (iOS fb2f77e5): 13 cümle-anahtar kalktı, 15 nokta-anahtar geldi.
  // 316 → 317 (iOS 4189979e, Blok 99): Onboarding ileri düğmesi `etiket.next` (d4cba18f).
  expect(hepsi.length).toBe(317);
});

test('her ikon adı çizilir (boş SVG yok) ve her renk adı tanımlı', () => {
  const ikonlar = new Set<string>(['xmark.circle.fill', 'chevron.right', 'checkmark', 'arrow.right.circle.fill', 'checkmark.circle.fill', 'checkmark.shield.fill', 'lock.fill', 'scope']);
  const renkler = new Set<string>();
  for (const icerik of Object.values(EKRANLAR)) {
    yuru(icerik, (x, alan) => {
      if (typeof x !== 'string' || !alan) return;
      if (['ikon', 'motif', 'sembol'].includes(alan)) ikonlar.add(x);
      if (['renk', 'zemin', 'parilti', 'ustRenk', 'altRenk', 'vurgu', 'orta', 'alt', 'gradyan'].includes(alan) && !x.includes(' ') && /^[a-zA-Z]+$/.test(x)) renkler.add(x);
    });
  }
  const eksik = [...ikonlar].filter(i => !ikonVarMi(i));
  expect(eksik).toEqual([]);
  expect(ikonlar.size).toBeGreaterThan(50);
  const tanimsiz = [...renkler].filter(r => !RENK_ADLARI.includes(r as never));
  expect(tanimsiz).toEqual([]);
});

test('iOS sırası: Hub 5 girdi, Forge 6 bölüm, LFA 9 bölüm + 4 sayfa, Streak 8 bölüm, Onboarding 5 sayfa', () => {
  expect(HUB.girdiler.map(g => g.hedef)).toEqual(['lfa', 'streak', 'forge', 'tier', 'subscription']);
  expect(FORGE.bolumler.map(b => b.satirlar.length)).toEqual([1, 2, 3, 2, 3, 3]);
  expect(FORGE.bolumler[0].baslik.a).toBe('forge.tut.gate.title'); // ÖNCE KAPI
  expect(KADEME.kademeler.map(k => k.ad)).toEqual(['Standard', 'Paragon', 'Ancient', 'Primal Ancient']);
  expect(KADEME.kurallar.map(k => k.ikon)).toEqual(['arrow.up.right.circle.fill', 'arrow.up.right.circle.fill', 'arrow.up.right.circle.fill', 'lock.fill', 'key.fill']);
  expect(ABONELIK.kademeler.map(k => [k.ad, k.ilk.length, k.aylik.length])).toEqual([
    ['Basic', 4, 3],
    ['Premium', 5, 4],
    ['Pro', 5, 5],
    ['Ultimate', 5, 5],
  ]);
  expect(LFA.bolumler.map(b => b.satirlar.length)).toEqual([3, 3, 4, 4, 4, 3, 6, 3, 3]);
  expect(LFA.sayfalar.map(s => s.yol)).toEqual(['streakHub', 'lfaEquipment', 'lfaLaser', 'quantumForge']);
  expect(SERI.bolumler.map(b => b.maddeler.length)).toEqual([4, 4, 5, 5, 3, 6, 3, 3]);
  expect(1 + ONBOARDING.sayfalar.length + 1).toBe(ONBOARDING.sayfaSayisi);
  expect(ONBOARDING.ant.setler.map(s => s.unvan)).toEqual(['STILL HAND', 'STORMBORN', 'UNBROKEN']);
});

test('Streak çerçeveleri StreakTier.milestones\'tan türer (metal adı yok)', () => {
  expect([...SERI_ESIKLERI]).toEqual([7, 30, 90, 365, 730, 1280]);
  const cerceve = SERI.bolumler.find(b => b.baslik.a === 'streak.tut.sec.frames')!;
  expect(cerceve.maddeler.map(([, a]) => a.a)).toEqual(SERI_ESIKLERI.map(g => `streak.tut.frames.day.${g}`));
});

test('LFA mod kartı ve LFA sayfaları yalnız var olan SKYol\'lara gider', () => {
  for (const m of Object.values(LFA_MODLARI)) expect(SK_YOLLAR).toContain(m.yol);
  for (const s of LFA.sayfalar) expect(SK_YOLLAR).toContain(s.yol);
  expect(LFA_MOD_GRUPLARI.flatMap(([, m]) => m).sort()).toEqual(Object.keys(LFA_MODLARI).sort());
});

test('Combo merdiveni = iOS ComboTier.forCombo eşikleri (LFA DONUK)', () => {
  const ornek: [number, number][] = [
    [0, 0], [-5, 0], [1, 1], [9, 1], [10, 2], [99, 2], [100, 3], [999, 3], [1_000, 4], [9_999, 4],
    [10_000, 5], [99_999, 5], [100_000, 6], [999_999, 6], [1_000_000, 7], [9_999_999, 7],
    [10_000_000, 8], [99_999_999, 8], [100_000_000, 9], [999_999_999, 9], [1_000_000_000, 10], [5e12, 10],
  ];
  for (const [deger, b] of ornek) expect([deger, komboBasamagi(deger)]).toEqual([deger, b]);
  expect(KOMBO_BASAMAKLARI).toHaveLength(10);
  expect(basamakEtiketi(0)).toBe('');
  expect(basamakEtiketi(3)).toBe('3/10');
  expect(KOMBO_BASAMAKLARI.map(k => k.aralik)).toEqual(['1–9', '10–99', '100–999', '1K–9.9K', '10K–99.9K', '100K–999.9K', '1M–9.9M', '10M–99.9M', '100M–999.9M', '1B+']);
});
