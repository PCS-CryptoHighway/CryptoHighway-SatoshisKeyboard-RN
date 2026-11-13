/**
 * X134 · X127 siyah rolleri (iOS `Color.swift` `rdlOrtu` · `rdlCukur` · `rdlGolge` · `rdlOrtuPaneli` ·
 * `rdlKazima` · `rdlVurguUstuMetin`; `X95-SIYAH-ROL-NOTU` kapanışı).
 * Beklenen değer elle yazılmaz: iOS'tan ÜRETİLMİŞ `ios-tema.json` paletinden iOS formülüyle hesaplanır.
 * Koyu temalarda rol, taşındığı eski sabit dizeyi BAYT BAYT verir (piksel farkı 0).
 * iOS kaynağı varsa formüllerin kendisi de çivilenir (kardeş depo yoksa ⚪ atlanır).
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../tools/jest/altSurec';
import ios from '../sozlesme/ios-tema.json';
import { kosulluBlok, kardesKaynak } from '../../../../tools/jest/kardesDepo';
import { TEMALAR, type SkTemaAdi } from '../tokens';
import { acikMi, cukurTarifi, golgeTarifi, kazimaTarifi, ortuTarifi, renkTarifi } from '../roller';
import { temaKur } from '../useTema';

const T = TEMALAR as readonly SkTemaAdi[];
const palet = (t: SkTemaAdi) => (ios.palet as Record<string, Record<string, string | number | boolean>>)[t];
const SIYAH = '000000';

test('dört α rolü × 9 tema = iOS formülü (Pro `colorBlack`, öteki temalar palet alanı)', () => {
  for (const t of T) {
    const p = palet(t);
    const pro = t === 'pro';
    for (const a of [0, 0.2, 0.45, 0.55, 1]) {
      expect(ortuTarifi(t, a)).toEqual({ hex: pro ? SIYAH : p.ortu, alfa: a });
      expect(cukurTarifi(t, a)).toEqual(!pro && p.cukurOpak ? { hex: p.girdi, alfa: 1 } : { hex: SIYAH, alfa: a });
      expect(golgeTarifi(t, a)).toEqual({ hex: SIYAH, alfa: pro ? a : a * (p.golgeOrani as number) });
      expect(kazimaTarifi(t, a)).toEqual({ hex: pro ? SIYAH : p.kazima, alfa: a });
    }
  }
});

test('ortuPaneli (açıkta kart, ötekinde rdlZemin) · vurguUstuMetin (Pro colorBlack, ötekinde inkOnAccent)', () => {
  for (const t of T) {
    const r = renkTarifi(t);
    expect(r.ortuPaneli).toEqual(acikMi(t) ? { hex: palet(t).kart, alfa: 1 } : r.zemin);
    expect(r.vurguUstuMetin).toEqual({ hex: t === 'pro' ? SIYAH : palet(t).vurguUstu, alfa: 1 });
  }
});

test('koyu temalarda piksel farkı 0: rol, taşındığı eski sabit dizeyi verir', () => {
  const koyu = T.filter(t => !acikMi(t));
  expect(koyu).toHaveLength(7);
  for (const t of koyu) {
    const r = temaKur(t).renk;
    for (const a of [0.2, 0.4, 0.45, 0.5, 0.55]) {
      const eski = `rgba(0,0,0,${a})`;
      expect([r.ortu(a), r.cukur(a), r.golge(a), r.kazima(a)]).toEqual([eski, eski, eski, eski]);
    }
    expect(r.ortuPaneli).toBe(r.zemin);
  }
});

test('açık temalar (Simple · Focus): örtü beyaz, çukur girdi opak, gölge × 0,27, kazıma beyaz, panel kart', () => {
  for (const t of ['simple', 'focus'] as const) {
    const r = temaKur(t).renk;
    expect(r.ortu(0.55)).toBe('rgba(255,255,255,0.55)');
    expect(r.cukur(0.55)).toBe('#EBEBED');
    expect(r.golge(0.45)).toBe(`rgba(0,0,0,${0.45 * 0.27})`);
    expect(r.kazima(0.55)).toBe('rgba(255,255,255,0.55)');
    expect(r.ortuPaneli).toBe('#F4F4F5');
  }
});

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
kosulluBlok(iosVar, 'IOS')('iOS `Color.swift` formülleri (aynı kural)', () => {
  const c = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:CryptoHighway/Extensions&Enums/Color.swift`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).stdout;
  test('beş rolün gövdesi', () => {
    expect(c).toMatch(/static var rdlOrtu: Color \{\s*TemaYonetici\.ortak\.etkinTema == \.pro \? \.colorBlack : Color\(hex: TemaYonetici\.palet\.ortu\)/);
    expect(c).toMatch(
      /static func rdlCukur\(_ alfa: Double\) -> Color \{\s*TemaYonetici\.ortak\.etkinTema != \.pro && TemaYonetici\.palet\.cukurOpak\s*\? Color\(hex: TemaYonetici\.palet\.girdi\)\s*: Color\.colorBlack\.opacity\(alfa\)/,
    );
    expect(c).toMatch(
      /static func rdlGolge\(_ alfa: Double\) -> Color \{\s*TemaYonetici\.ortak\.etkinTema == \.pro\s*\? Color\.colorBlack\.opacity\(alfa\)\s*: Color\.colorBlack\.opacity\(alfa \* TemaYonetici\.palet\.golgeOrani\)/,
    );
    expect(c).toMatch(/static var rdlOrtuPaneli: Color \{\s*TemaYonetici\.ortak\.etkinTema\.acik \? Color\(hex: TemaYonetici\.palet\.kart\) : rdlZemin/);
    expect(c).toMatch(
      /static func rdlKazima\(_ alfa: Double\) -> Color \{\s*TemaYonetici\.ortak\.etkinTema == \.pro\s*\? Color\.colorBlack\.opacity\(alfa\)\s*: Color\(hex: TemaYonetici\.palet\.kazima\)\.opacity\(alfa\)/,
    );
    expect(c).toMatch(/static var rdlVurguUstuMetin: Color \{\s*TemaYonetici\.ortak\.etkinTema == \.pro \? \.colorBlack : inkOnAccent/);
    expect(c).toMatch(/static var inkOnAccent: Color \{ Color\(hex: TemaYonetici\.palet\.vurguUstu\) \}/);
  });
});
