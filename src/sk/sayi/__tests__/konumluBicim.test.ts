/**
 * Numaralı yer tutucu (RN Blok 164b ← iOS 156): iOS çoğul taşımasıyla şablonlar
 * `%1$@ pts to %2$@`, `%1$d of %2$d` gibi İNDİSLİ geldi. iOS `String(format:)`
 * `%N$` belirtecini konumla doldurur; RN'in her biçim kapısı da öyle yapmalı.
 * Ölçüm (164b): lonca · sefer · ayarlar `aTf` · terminal · uyanış `bicimle` ·
 * streak `iT` indisi tanımıyordu (lonca tablosunda 5 indisli anahtar vardı).
 *
 * (1) DAVRANIŞ — dışa açık her kapı ters sıralı şablonu konumla doldurur
 *     (tabloda olmayan anahtar şablonun kendisine düşer; o yüzden şablon anahtar
 *     olarak verilir).
 * (2) YASA — `src/` altında çok argümanlı her `.replace(/%…/)` kapısı `(\d+)\$`
 *     yakalar; tek argümanlı kapılar adıyla ve gerekçesiyle istisnadır.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import i18next from 'i18next';
import { lonca } from '../../ekranlar/lonca/dil';
import { tf as seferTf } from '../../ekranlar/sefer/dil';
import { aTf } from '../../ekranlar/ayarlar/dil';
import { bicimle as terminalBicimle } from '../../terminal/dil';
import { bicimle as uyanisBicimle } from '../../uyanis/cekirdek/bicim';
import { bicimle as magazaBicimle } from '../../ekranlar/magaza/dil';
import { bicimle as sezonBicimle } from '../../ekranlar/sezon/bicim';
import { iosBicim } from '../../ekranlar/defterler/ortak/metin';
import { iT } from '../../ekranlar/ilerleme/SkStreakEkrani';
import { sayiEkiBicimle } from '../turkceSayiEki';

const SABLON = '%2$@ · %1$d';
const BEKLENEN = 'x · 5';

describe('numaralı yer tutucu: her kapı konumla doldurur', () => {
  beforeAll(async () => {
    if (!i18next.isInitialized) await i18next.init({ lng: 'en', resources: {} });
    await i18next.changeLanguage('en');
  });

  const kapilar: Array<[string, () => string]> = [
    ['lonca', () => lonca(SABLON, 5, 'x')],
    ['sefer tf', () => seferTf(SABLON, 5, 'x')],
    ['ayarlar aTf', () => aTf('yok.boyle.anahtar', SABLON, 5, 'x')],
    ['terminal bicimle', () => terminalBicimle(SABLON, 5, 'x')],
    ['magaza bicimle', () => magazaBicimle(SABLON, [5, 'x'])],
    ['sezon bicimle', () => sezonBicimle(SABLON, 5, 'x')],
    ['defterler iosBicim', () => iosBicim(SABLON, [5, 'x'])],
    ['sayiEkiBicimle (gunlukDonus dTf)', () => sayiEkiBicimle(SABLON, [5, 'x'], 'en')],
    ['ilerleme SkStreak iT', () => iT(SABLON, 5, 'x')],
  ];
  it.each(kapilar)('%s', (_ad, cagri) => {
    expect(cagri()).toBe(BEKLENEN);
  });

  it('uyanış bicimle (yalnız %@) konumla', () => {
    expect(uyanisBicimle('%2$@ · %1$@', 'a', 'b')).toBe('b · a');
  });

  it('konumsuz şablon sırayla (eski davranış aynen)', () => {
    expect(lonca('%@ · %d', 'x', 5)).toBe('x · 5');
    expect(seferTf('%d · %@', 5, 'x')).toBe('5 · x');
    expect(aTf('yok.boyle.anahtar', '%@ · %d', 'x', 5)).toBe('x · 5');
    expect(terminalBicimle('%@ · %d', 'x', 5)).toBe('x · 5');
    expect(iT('%@ · %d', 'x', 5)).toBe('x · 5');
  });

  it('iOS 156 gerçek şablonları (EN tabloları)', () => {
    const magazaEn = require('../../ekranlar/magaza/dil/en.json') as Record<string, string>;
    expect(magazaBicimle(magazaEn['purchase.vip.ptsTo'], ['1.2K', 'GOLD'])).toBe('1.2K pts to GOLD');
    expect(magazaBicimle(magazaEn['purchase.gold.forgeLevels'], [12])).toBe('≈ 12 reforge levels from +0');
    const salonTr = require('../../ekranlar/salon/dil/tr.json') as Record<string, string>;
    expect(sayiEkiBicimle(salonTr['fight.bout.answered'], [3, 5], 'tr')).toMatch(/^5 vuruşun 3'üne/);
    const loncaEn = require('../../ekranlar/lonca/dil/en.json') as Record<string, string>;
    expect(lonca('orders.presence.line', '12', 3, '4.5K')).toBe(
      loncaEn['orders.presence.line'].replace('%1$@', '12').replace('%2$d', '3').replace('%3$@', '4.5K'),
    );
  });
});

// ── (2) yasa: çok argümanlı kapı indisi tanır ─────────────────────────────────
const KOK = resolve(__dirname, '..', '..', '..', '..');
/** Tek argümanlı kapılar: şablonda en çok bir yer tutucu, indis anlamsız. */
const TEK_ARGUMAN: Record<string, string> = {
  'src/sk/sifir/sifir.ts': 'toTarget tek %d (hedef)',
  'src/sk/kabuk/dil.ts': 'skTf tek sayı',
  'src/sk/ekranlar/sosyal/dil.ts': 'sosyalTf tek değer',
  'src/sk/uyanis/metin.ts': 'tek sayı; %1$d de tanınır',
  'src/sk/uyanis/akis.ts': 'arcadeBilgi tek %@ (saat)',
  'src/screens/ActivityScreen/components/QuestStrip/index.tsx': 'quest.claimGold tek %d',
  'src/screens/LimitOrderScreen/Action/index.tsx': 'yer tutucu değil: yüzde işareti ayıklama',
};

const dosyalar = (dizin: string): string[] =>
  readdirSync(dizin).flatMap(ad => {
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) return ad === '__tests__' || ad === 'node_modules' ? [] : dosyalar(yol);
    return /\.(ts|tsx)$/.test(ad) && !/\.test\./.test(ad) ? [yol] : [];
  });

describe('yasa: çok argümanlı biçim kapısı `%N$` tanır', () => {
  const kapilar = dosyalar(join(KOK, 'src')).flatMap(yol => {
    const kod = readFileSync(yol, 'utf8');
    return [...kod.matchAll(/\.replace(?:All)?\((\/%[^\n]*?\/g?|'%[^']*'|"%[^"]*")\s*,/g)].map(m => ({
      yol: relative(KOK, yol),
      desen: m[1],
    }));
  });

  it('vakum: ≥ 15 kapı bulunur', () => {
    expect(kapilar.length).toBeGreaterThanOrEqual(15);
  });

  it('istisna dışındaki her kapı `(\\d+)\\$` yakalar', () => {
    const ihlal = kapilar.filter(k => !(k.yol in TEK_ARGUMAN) && !k.desen.includes('(\\d+)\\$'));
    expect(ihlal).toEqual([]);
  });

  it('istisna listesi bayat değil (her satır hâlâ bir kapı)', () => {
    const yollar = new Set(kapilar.map(k => k.yol));
    expect(Object.keys(TEK_ARGUMAN).filter(y => !yollar.has(y))).toEqual([]);
  });
});
