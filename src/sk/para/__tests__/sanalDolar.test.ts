/**
 * SANAL $ — tek biçimleyicinin sözleşmesi (KARAR 52 · R1).
 *
 * 1. ORTAK VEKTÖRLER: `sanal-dolar-vektorleri.json` Server
 *    `tests/icerik/sanal-dolar-vektorleri.json`ın BAYT BAYT aynasıdır
 *    (kaynak `origin/sk-sanal-dolar` 07a913da; Server `sk`ye inince oradan).
 *    Girdi P1X; `p1xMetni(p1x)` ve `metin(p1x / 100)` aynı çıktıyı verir.
 * 2. AYNA KAYMASI: `../Server` varsa ayna Server'daki dosyayla birebir;
 *    yoksa ⚪ ölçülemedi (yeşil sayılmaz). Server var, dosya iki dalda da
 *    yok = 🔴 (veri eksikliği yeşil değildir).
 * 3. ÖLÇÜ = Node `Intl` (CLDR): rastgele 20.000 girdi × 2 dil × 3 biçim,
 *    yarım kuruş, eşik ve kademe sınırları dâhil, BİREBİR.
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';
import { grupla, isaretli, kisa, metin, p1xIsaretli, p1xMetni, seciliParaDili, type ParaDili } from '../sanalDolar';
import { kardes, olcumlu, kardesKaynak } from '../../../../tools/jest/kardesDepo';

type Vektor = { p1x: number | 'NaN'; en: string; tr: string };
const AYNA = path.join(__dirname, 'sanal-dolar-vektorleri.json');
const V: { metin: Vektor[]; kisa: Vektor[] } = JSON.parse(fs.readFileSync(AYNA, 'utf8'));
const DILLER: ParaDili[] = ['en', 'tr'];
const sayi = (p: Vektor['p1x']) => (p === 'NaN' ? NaN : p);

describe('ortak vektörler (Server ile aynı tablo)', () => {
  it('tablo boş değil (vakum)', () => {
    expect(V.metin.length).toBe(9);
    expect(V.kisa.length).toBe(10);
  });
  for (const dil of DILLER) {
    it.each(V.metin.map(v => [v.p1x, v[dil]] as const))(`metin ${dil}: %p P1X → %p`, (p, beklenen) => {
      expect(metin(sayi(p) / 100, dil)).toBe(beklenen);
      expect(p1xMetni(sayi(p), dil)).toBe(beklenen);
      if (p !== 'NaN') expect(p1xMetni(String(p), dil)).toBe(beklenen);
    });
    it.each(V.kisa.map(v => [v.p1x, v[dil]] as const))(`kisa ${dil}: %p P1X → %p`, (p, beklenen) => {
      expect(kisa(sayi(p) / 100, dil)).toBe(beklenen);
    });
  }
});

describe('ayna kayması (Server)', () => {
  const server = kardes('Server');
  olcumlu(server)('ayna Server dosyasıyla bayt bayt aynı', () => {
    const kok = server.dizin('package.json');
    expect(kok).toBeDefined();
    const yol = 'tests/icerik/sanal-dolar-vektorleri.json';
    const disk = path.join(kok!, yol);
    let kaynak: string | undefined = fs.existsSync(disk) ? fs.readFileSync(disk, 'utf8') : undefined;
    for (const ref of [kardesKaynak('Server').ref, 'origin/sk-sanal-dolar']) {
      if (kaynak !== undefined) break;
      try {
        kaynak = execFileSync('git', ['-C', kok!, 'show', `${ref}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      } catch {
        kaynak = undefined;
      }
    }
    expect(kaynak).toBeDefined();
    expect(fs.readFileSync(AYNA, 'utf8')).toBe(kaynak);
  });
});

describe('kural uçları', () => {
  it('eksi ASCII, U+2212 yok; −0 ve sıfıra yuvarlanan negatif eksisiz', () => {
    expect(metin(-0.75, 'tr')).toBe('-$0,75');
    expect(metin(-0, 'en')).toBe('$0.00');
    expect(metin(-0.004, 'en')).toBe('$0.00');
    expect(metin(-0.005, 'en')).toBe('-$0.01');
    for (const d of DILLER) for (const x of [-1, -0.75, -1234.5, -1e9]) {
      expect(metin(x, d)).not.toContain('−');
      expect(isaretli(x, d)).not.toContain('−');
      expect(kisa(x, d)).not.toContain('−');
    }
  });
  it('yarım kuruş sıfırdan uzağa, ikili çarpım tuzağı yok', () => {
    expect(metin(1.005, 'en')).toBe('$1.01');
    expect(metin(0.285, 'tr')).toBe('$0,29');
    expect(metin(2.675, 'en')).toBe('$2.68');
    expect(metin(-1.005, 'en')).toBe('-$1.01');
  });
  it('isaretli: sıfırda +, ayraçlar dilin', () => {
    expect(isaretli(0, 'en')).toBe('+$0.00');
    expect(isaretli(-0.001, 'tr')).toBe('+$0,00');
    expect(isaretli(0.75, 'tr')).toBe('+$0,75');
    expect(isaretli(-0.75, 'tr')).toBe('-$0,75');
    expect(isaretli(-1234.5, 'en')).toBe('-$1,234.50');
    expect(isaretli(NaN, 'en')).toBe('—');
  });
  it('kisa: 1000 altı aşağı tam; negatif kademe atlar, 999.9a kırpılmaz', () => {
    expect(kisa(999.99, 'en')).toBe('$999');
    expect(kisa(-0.75, 'tr')).toBe('-$1');
    expect(kisa(-999.49, 'en')).toBe('-$1K');
    expect(kisa(-999.49, 'tr')).toBe('-$1\u00A0B');
    expect(kisa(-999_950, 'en')).toBe('-$1M');
    expect(kisa(1_999_999, 'en')).toBe('$1.9M');
    expect(kisa(-0, 'en')).toBe('$0');
    expect(kisa(Infinity, 'tr')).toBe('—');
  });
  it('TR kısa harf ile sayı arası bölünmez boşluk', () => {
    expect(kisa(1250, 'tr')).toBe('$1,2\u00A0B');
    expect(kisa(1_250_000, 'tr')).toBe('$1,2\u00A0Mn');
    expect(kisa(3.4e9, 'tr')).toBe('$3,4\u00A0Mr');
    expect(kisa(1e12, 'tr')).toBe('$1\u00A0Tn');
  });
  it('P1X dizesi 2^53 üstünde kesin (sayıya dönmez)', () => {
    expect(p1xMetni('9223372036854775807', 'en')).toBe('$92,233,720,368,547,758.07');
    expect(p1xMetni('9223372036854775807', 'tr')).toBe('$92.233.720.368.547.758,07');
    expect(p1xMetni('-9223372036854775808', 'en')).toBe('-$92,233,720,368,547,758.08');
    expect(p1xMetni('12abc', 'en')).toBe('—');
    expect(p1xMetni('', 'en')).toBe('—');
    expect(p1xMetni('70', 'tr')).toBe('$0,70');
    expect(p1xMetni('70.5', 'en')).toBe('$0.71');
    expect(p1xIsaretli(10_000, 'tr')).toBe('+$100,00');
    expect(p1xIsaretli(0, 'en')).toBe('+$0.00');
  });
  it('grupla yalnız ayracı koyar', () => {
    expect(grupla('1234567', ',')).toBe('1,234,567');
    expect(grupla('123', '.')).toBe('123');
  });
  it('seçili dil i18next dilinden (cihaz bölgesi değil)', () => {
    expect(['en', 'tr']).toContain(seciliParaDili());
  });
});

describe('ölçü = Node Intl (CLDR), BİREBİR', () => {
  const YEREL: Record<ParaDili, string> = { en: 'en-US', tr: 'tr-TR' };
  // `signDisplay: 'negative'` (−0 → `$0`; kural: eksi sıfır yok) ve
  // `roundingMode` ES2023'tür; projenin TS `lib`i onları tanımaz.
  const secenek = (o: Record<string, unknown>) => o as unknown as Intl.NumberFormatOptions;
  const tam = (d: ParaDili) =>
    new Intl.NumberFormat(YEREL[d], secenek({ style: 'currency', currency: 'USD', signDisplay: 'negative' }));
  const kisaIntl = (d: ParaDili) =>
    new Intl.NumberFormat(
      YEREL[d],
      secenek({
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 1,
        roundingMode: 'floor',
        signDisplay: 'negative',
      }),
    );
  const isaretliIntl = (d: ParaDili) =>
    new Intl.NumberFormat(YEREL[d], { style: 'currency', currency: 'USD', signDisplay: 'exceptZero' });

  // Tohumlu üreteç (Park–Miller, 48271): her koşu aynı 20.000 girdi; çarpım
  // 2^47 altında, kayan nokta kesin.
  let tohum = 52_052;
  const rastgele = () => {
    tohum = (tohum * 48271) % 2147483647;
    return tohum / 2147483647;
  };
  const girdiler: number[] = [];
  for (let i = 0; i < 20_000; i++) {
    const us = Math.floor(rastgele() * 17) - 3; // 1e-3 … 1e13
    const isaret = rastgele() < 0.4 ? -1 : 1;
    const tur = i % 4;
    let x = rastgele() * 10 ** us;
    if (tur === 1) x = Math.round(x * 100) / 100 + 0.005; // yarım kuruş
    if (tur === 2) x = Math.round(x * 1000) / 1000; // üç ondalık
    if (tur === 3) x = 10 ** Math.max(us, 3) * (1 - rastgele() * 1e-4); // kademe sınırına yakın
    girdiler.push(isaret * x);
  }
  girdiler.push(999.995, -999.995, 999_950, -999_950, 999_999.99, -999_999.99, 1e15, -1e15, 1e16, 0.005, -0.005);

  for (const d of DILLER) {
    it(`metin ${d}`, () => {
      const f = tam(d);
      const sapma = girdiler.filter(x => metin(x, d) !== f.format(x));
      expect(sapma.slice(0, 5).map(x => [x, metin(x, d), f.format(x)])).toEqual([]);
    });
    it(`isaretli ${d} (sıfırda +)`, () => {
      const f = isaretliIntl(d);
      const sapma = girdiler.filter(x => {
        const beklenen = f.format(x);
        // `exceptZero` sıfırda işaretsiz yazar; kural sıfırda `+` ister.
        const kural = /^[+-]/.test(beklenen) ? beklenen : '+' + beklenen;
        return isaretli(x, d) !== kural;
      });
      expect(sapma.slice(0, 5)).toEqual([]);
    });
    it(`kisa ${d}`, () => {
      const f = kisaIntl(d);
      const sapma = girdiler.filter(x => kisa(x, d) !== f.format(Math.abs(x) < 1000 ? Math.floor(x) : x));
      expect(sapma.slice(0, 5).map(x => [x, kisa(x, d), f.format(Math.abs(x) < 1000 ? Math.floor(x) : x)])).toEqual([]);
    });
  }
});
