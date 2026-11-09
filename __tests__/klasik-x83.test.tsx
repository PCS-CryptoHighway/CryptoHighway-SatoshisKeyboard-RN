/**
 * X83 · X76 B bulguları: dil aboneliği, çift para satırı, 44 dp, TR tuş adı, Reduce Motion.
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { dokunmaPayi, DOKUNMA_HEDEFI } from '../src/utils/metrics';
import { tusAdi } from '../src/components/Numpad/NumpadItem';
import en from '../src/localization/locales/en.json';
import tr from '../src/localization/locales/tr.json';

const kok = join(__dirname, '..');
const oku = (y: string) => readFileSync(join(kok, y), 'utf8');
const dolas = (d: string): string[] =>
  readdirSync(join(kok, d)).flatMap(a => {
    const y = join(d, a);
    if (a === '__tests__') return [];
    return statSync(join(kok, y)).isDirectory() ? dolas(y) : /\.tsx?$/.test(a) ? [y] : [];
  });

describe('Reduce Motion (R10)', () => {
  it('Classic: sonsuz döngü taşıyan her dosya hareket kapısından geçer', () => {
    const dosyalar = [...dolas('src/screens'), ...dolas('src/components')];
    const dongu = dosyalar.filter(y => /withRepeat\(|Animated\.loop\(/.test(oku(y)));
    expect(dongu.length).toBeGreaterThanOrEqual(9);
    const kapisiz = dongu.filter(y => !/useAzHareket|isReduceMotionEnabled/.test(oku(y)));
    expect(kapisiz).toEqual([]);
  });
});

describe('dokunma alanı (R6)', () => {
  it('görsel ölçüyü 44 dp\'ye tamamlar, büyükse açmaz', () => {
    const p = dokunmaPayi(30, 20);
    expect(30 + p.top + p.bottom).toBe(DOKUNMA_HEDEFI);
    expect(20 + p.left + p.right).toBe(DOKUNMA_HEDEFI);
    expect(dokunmaPayi(60, 60)).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
  });
  it.each([
    'src/screens/ActivityScreen/components/ActivityHeader/HeaderButton.tsx',
    'src/screens/ActivityScreen/components/ActivityHeader/index.tsx',
    'src/components/Avatar.tsx',
    'src/components/SubHeader/LeftCard.tsx',
    'src/screens/TerminalScreen/components/TerminalFilter/FilterItem.tsx',
    'src/screens/TerminalScreen/Contents/CryptoContent/components/Symbols/index.tsx',
    'src/screens/TerminalScreen/Contents/CryptoContent/components/Chart/IntervalItem.tsx',
    'src/screens/TerminalScreen/Contents/CryptoContent/components/Chart/Intervals.tsx',
    'src/screens/TerminalScreen/Contents/CryptoContent/components/TradesFilter/index.tsx',
    'src/screens/TerminalScreen/Contents/CaravanContent/components/MarketListFilterBar.tsx',
    'src/screens/TerminalScreen/Contents/CaravanContent/components/CaravanTabBar.tsx',
    'src/components/LFA/ClaimButton.tsx',
    'src/components/LFA/OnegetsuIndicator.tsx',
  ])('%s payı kullanır', y => {
    expect(oku(y)).toMatch(/hitSlop=\{dokunmaPayi\(/);
  });
});

describe('TR tuş adı (R9)', () => {
  const t = (k: string) => k;
  it('kimlik sabit, görünen ad katalogdan; yüzde dile göre (iOS `SKSayi.bps`)', () => {
    expect(tusAdi('CLEAR', t)).toBe('terminal.numpad.clear');
    expect(tusAdi('%75', t, 'en')).toBe('75%');
    expect(tusAdi('%75', t, 'tr')).toBe('%75');
    expect(tusAdi('MAX', t)).toBe('MAX');
    expect(tusAdi('7', t)).toBe('7');
  });
  it('katalog baytı iOS: CLEAR / TEMİZLE', () => {
    expect((en as any).terminal.numpad.clear).toBe('CLEAR');
    expect((tr as any).terminal.numpad.clear).toBe('TEMİZLE');
  });
  it('Select Pair elle yazılmaz', () => {
    const y = 'src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/PayAsset.tsx';
    expect(oku(y)).not.toContain("'Select Pair'");
  });
});

describe('üst şerit (R4 · R5)', () => {
  it('kök seçili dile bağlı: dil değişince ekranlar yeniden çizilir', () => {
    const s = oku('src/navigations/AppNavigator.tsx');
    expect(s).toContain('useSeciliDil()');
    expect(s).toMatch(/key=\{seciliDil\}[\s\S]*<RootNavigator \/>[\s\S]*<Sidebar \/>/);
  });
  it.each(['Inventory', 'AccountInfo', 'Friends', 'SalesHistory', 'Notifications', 'Profile'])(
    '%s: GlobalHeader altında para satırı iki kez çizilmez',
    e => {
      expect(oku(`src/screens/Profiles/${e}Screen/index.tsx`)).toMatch(/<SubHeader\s+paraGizli/);
    },
  );
});

describe('sheet gövdesi (X96)', () => {
  it('Bildirim paneli dinamik yol: boy gövdeden, %85 tavan, ölçüsüz sarmal yok', () => {
    const { bildirimPaneliSecenekleri } = require('../src/components/Sheet/NotificationBody');
    const o = bildirimPaneliSecenekleri();
    expect(o.enableDynamicSizing).toBe(true);
    expect(o.wrapWithBase).toBe(false);
    expect(o.snapPoints).toBeUndefined();
    expect(oku('src/screens/Profiles/SettingsScreen/index.tsx')).toContain('bildirimPaneliSecenekleri()');
  });
  it.each(['NotificationBody', 'ItemDetailBody'])('%s kütüphane kaydırıcısı kullanır', ad => {
    const s = oku(`src/components/Sheet/${ad}.tsx`);
    expect(s).toContain('<BottomSheetScrollView');
    expect(s).not.toMatch(/<ScrollView\b/);
  });
});
