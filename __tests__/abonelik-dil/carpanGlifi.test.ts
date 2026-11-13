/**
 * ÇARPAN GLİFİ — RN genelinde (KARAR 62 b·c, RN-abonelik-dil 2026-10-08).
 *
 * Kural: kaldıraç ve çarpan = sayı + küçük ASCII `x`, SONDA, boşluksuz
 * (`3x` · `1.50x` · TR `1,50x`). `×` (U+00D7) çarpan olarak, önde `x`/`×`
 * ("×60", "x3", `x${adet}`) yasak. Aritmetik işaret "a × b" (iki yanı boşluklu)
 * KALIR. TR tablolarda çarpanın ondalığı virgül (`1,0x`, KARAR 62 a).
 *
 * Tarama: oyuncunun okuduğu her dil tablosu (`dil/{en,tr}.json`, CH
 * `localization/locales`) + `src/` altındaki ts/tsx (yorumlar atlanır).
 * `sayi_bicim.py` yalnız `src/sk` kodunda önde `×` sayıyordu; dil tabloları
 * ve CH kodu kör kalmıştı ("3× Boost Scroll" oradan geçti).
 *
 * İSTİSNA (dar, gerekçeli, kendiliğinden kapanır): ⓘ içerikleri
 * (`src/sk/bilgi/icerik*`, `src/sk/terminal/bilgi/icerik*`) Server
 * `src/content/sk/info[-tr]` AYNASIDIR (sha256 manifest, `bilgi-ayna.mjs`);
 * düzeltme Server `sk-k6-ek`te. Aşağıdaki test istisnanın hâlâ GEREKLİ
 * olduğunu da ölçer: aynada çarpan ihlali kalmayınca kırmızı → istisnayı sil.
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecSync as execSync } from '../../tools/jest/altSurec';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const KOK = path.resolve(__dirname, '../..');
const dosyalar = execSync('git ls-files src', { cwd: KOK, encoding: 'utf8' }).split('\n').filter(Boolean);

const AYNA_ISTISNASI = /^src\/sk\/(bilgi|terminal\/bilgi)\/icerik(-tr)?\//;
const tabloMu = (y: string) =>
  /\/(en|tr)\.json$/.test(y) || /\.icerik(\.tr)?\.json$/.test(y);
const trMi = (y: string) => /\/tr\.json$/.test(y) || /\.tr\.json$/.test(y);

/** Metin içinde çarpan ihlali (dize değeri ya da yorumsuz kod satırı). */
const IHLAL: Array<[string, RegExp]> = [
  // `3×` · `%d×` · `}×` · `@×` — çarpı sayıya YAPIŞIK sonda (aritmetikte boşluk var)
  ['sonda_carpi', /(?:\d|%[d@]|\}|@)×(?!\s*\d)/],
  // `×3` · `×%d` · `×${` · `×{{` · `×1.5` — önde çarpı
  ['onde_carpi', /×(?:\d|%[d@]|\$\{|\{\{)/],
  // `' ×' + n` — dize birleştirmeyle önde çarpı
  ['onde_carpi_birlesim', /['"`]\s?×['"`]\s*\+/],
  // ` x3` · ` x${adet}` · `UP x3` — önde ASCII x
  ['onde_x', /(?:^|[\s(>"'`—-])x(?:\d|\$\{|%[d@]|\{\{)/],
];
/** Kodda önde x yalnız METİN bağlamında: `` `${ad} x${adet}` `` · JSX `{ad} x1` (SVG `x1=` değil). */
const IHLAL_KOD: Array<[string, RegExp]> = [
  ...IHLAL.filter(([ad]) => ad !== 'onde_x'),
  ['onde_x', /[\s>`]x\$\{|\}\s+x\d+(?![\w=])/],
];
const TR_NOKTA = /\d\.\d+x\b/;

const yaprak = (d: unknown, yol = ''): Array<[string, string]> => {
  if (typeof d === 'string') return [[yol, d]];
  if (Array.isArray(d)) return d.flatMap((v, i) => yaprak(v, `${yol}[${i}]`));
  if (d && typeof d === 'object') return Object.entries(d).flatMap(([k, v]) => yaprak(v, yol ? `${yol}.${k}` : k));
  return [];
};

/** `//` ve `/* *\/` yorumlarını boşaltır (dize içini korur; `sayi_bicim.py#yorumsuz`). */
const yorumsuz = (m: string): string => {
  let o = '';
  let tirnak: string | null = null;
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (tirnak) {
      o += c;
      if (c === '\\') { o += m[++i] ?? ''; continue; }
      if (c === tirnak) tirnak = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { tirnak = c; o += c; continue; }
    if (m.startsWith('//', i)) { const j = m.indexOf('\n', i); i = (j < 0 ? m.length : j) - 1; continue; }
    if (m.startsWith('/*', i)) {
      const j = m.indexOf('*/', i + 2);
      const son = j < 0 ? m.length : j + 2;
      o += m.slice(i, son).replace(/[^\n]/g, ' ');
      i = son - 1;
      continue;
    }
    o += c;
  }
  return o;
};
// JSX içi `{/* … */}` yorumları da `/*` ile başlar → kapsanır.

const tablolarinIhlali = (istisna: boolean): string[] => {
  const out: string[] = [];
  for (const y of dosyalar.filter(tabloMu)) {
    if (AYNA_ISTISNASI.test(y) !== istisna) continue;
    let d: unknown;
    try { d = JSON.parse(readFileSync(path.join(KOK, y), 'utf8')); } catch { continue; }
    for (const [k, v] of yaprak(d)) {
      for (const [ad, re] of IHLAL) if (re.test(v)) out.push(`${y} ${k} ${ad}: ${v.slice(0, 80)}`);
      if (trMi(y) && TR_NOKTA.test(v)) out.push(`${y} ${k} tr_nokta: ${v.slice(0, 80)}`);
    }
  }
  return out;
};

describe('çarpan glifi (KARAR 62)', () => {
  it('kendinden kaç dosya okudu (kör tarama değil)', () => {
    expect(dosyalar.filter(tabloMu).length).toBeGreaterThan(40);
    expect(dosyalar.filter(y => /\.tsx?$/.test(y)).length).toBeGreaterThan(800);
  });

  it('dil tablolarında çarpan `×`, önde x ve TR noktalı çarpan yok', () => {
    expect(tablolarinIhlali(false)).toEqual([]);
  });

  it('src kodunda (yorumsuz) oyuncu metninde çarpan `×` ve önde x yok', () => {
    const out: string[] = [];
    for (const y of dosyalar.filter(f => /\.tsx?$/.test(f) && !/__tests__|\.test\./.test(f))) {
      const satirlar = yorumsuz(readFileSync(path.join(KOK, y), 'utf8')).split('\n');
      satirlar.forEach((s, i) => {
        for (const [ad, re] of IHLAL_KOD) if (re.test(s)) out.push(`${y}:${i + 1} ${ad}: ${s.trim().slice(0, 90)}`);
      });
    }
    expect(out).toEqual([]);
  });

  it('ⓘ ayna istisnası hâlâ gerekli (Server sk-k6-ek birleşip ayna yenilenince kırmızı → istisnayı sil)', () => {
    expect(tablolarinIhlali(true).length).toBeGreaterThan(0);
  });

  it('dedektör kendi örneklerini yakalar (kör sayaç değil)', () => {
    const yakala = (s: string) => IHLAL.filter(([, re]) => re.test(s)).map(([ad]) => ad);
    expect(yakala('3× Boost Scroll')).toEqual(['sonda_carpi']);
    expect(yakala('×%d/day')).toEqual(['onde_carpi']);
    expect(yakala('kazanırsa ×%@')).toEqual(['onde_carpi']);
    expect(yakala("+ (m != null ? ' ×' + kat(m) : '')")).toEqual(['onde_carpi_birlesim']);
    expect(yakala('{`${r.trades}×`}')).toEqual(['sonda_carpi']);
    expect(yakala('{`${item.name} x${item.availableQuantity}`}')).toEqual(['onde_x']);
    expect(yakala('UP x3')).toEqual(['onde_x']);
    expect(yakala('Omegatsu tap gain × streak day count')).toEqual([]);
    expect(yakala('`${kisa} × ${uzun} px`')).toEqual([]);
    expect(yakala('3x Boost Scroll · 1.50x · %dx/day · 0x1F')).toEqual([]);
    const kod = (s: string) => IHLAL_KOD.filter(([, re]) => re.test(s)).map(([ad]) => ad);
    expect(kod('{`${item.name} x${item.availableQuantity}`}')).toEqual(['onde_x']);
    expect(kod('{pair.baseItemName} x1')).toEqual(['onde_x']);
    expect(kod('<LinearGradient id="g" x1="0" y1="0" x2="1">')).toEqual([]);
    expect(kod('x1={c + Math.cos(a) * ic}')).toEqual([]);
    expect(TR_NOKTA.test('1.0x · 10 seviye')).toBe(true);
    expect(TR_NOKTA.test('1,0x · 10 seviye')).toBe(false);
  });
});
