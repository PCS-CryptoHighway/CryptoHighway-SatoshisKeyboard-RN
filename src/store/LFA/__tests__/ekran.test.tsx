/**
 * LFA yüzeyleri EN + TR çizilmiş ağaçtan okunur (cihaz karesi ölçülemediğinde
 * metin kanıtı): combo sunucudan, "P1X" sözcüğü yok, Ultimate kutlaması
 * sunucunun sayısıyla sanal $; ⚡ pencere dışında kapalı.
 */
import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';
import { useLFAStore } from '../LFAStore';

const mockAc = jest.fn();
jest.mock('../../../store/sheetStore', () => ({ SheetAPI: { open: (...a: unknown[]) => mockAc(...a) } }));
jest.mock('../../../store/authStore', () => ({
  useAuthStore: Object.assign((sec: (s: unknown) => unknown) => sec({ user: { uid: 'u1' } }), {
    getState: () => ({ user: { uid: 'u1' } }),
  }),
}));
jest.mock('../../../providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));
// KARAR 106 (Blok 299): Classic kataloğu sunucu uçlarından — vektör Server kaynağının aynası.
const mockKatalog: { blueprints: unknown; esyalar: unknown[]; kusanili: unknown[]; harita: unknown[]; kunye: unknown[] } = {
  blueprints: undefined,
  esyalar: [],
  kusanili: [],
  harita: [],
  kunye: [],
};
jest.mock('../../../hook/LFA/lfa.hook', () => ({
  useLFAGameItems: () => ({ data: { data: mockKatalog.esyalar }, isLoading: false }),
  useEquippedLFAItems: () => ({ data: { data: mockKatalog.kusanili } }),
  useEnvanterHaritasi: () => ({ data: { data: mockKatalog.harita } }),
  useLfaKunye: () => ({ data: { data: mockKatalog.kunye } }),
  useEquipItem: () => ({ mutate: jest.fn() }),
  useUnequipItem: () => ({ mutate: jest.fn() }),
}));
jest.mock('../../../hook/refinement/useRefinement', () => ({
  useRefinementBlueprints: () => ({ data: mockKatalog.blueprints }),
}));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ goBack: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../../../components/BackHeader', () => () => null);
jest.mock('../../../components/LFA/SlashFX', () => ({ SlashFXContainer: () => null }));
jest.mock('../../../providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { primaryActive: '#00E5FF' } } }),
}));
jest.mock('../../../sk/kabuk/dil', () => ({ skDil: () => (require('i18next') as typeof i18next).language }));

import LFAMiniScreen from '../../../screens/LFAMiniScreen';
import LFAScreen from '../../../screens/LFAScreen';
import { ultimateKutlamasi, omegatsuBildirimi } from '../../../components/LFA/LfaSoketKoprusu';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const agaclar: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
  mockAc.mockClear();
  useLFAStore.getState().resetGame();
});

const dil = async (l: 'en' | 'tr') => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
  await i18next.changeLanguage(l);
};

const metinler = (ag: ReactTestRenderer): string[] =>
  ag.root.findAllByType(Text).map(t => {
    const c = t.props.children;
    return (Array.isArray(c) ? c : [c]).filter(x => typeof x === 'string' || typeof x === 'number').join('');
  });

const ciz = async (el: React.ReactElement): Promise<ReactTestRenderer> => {
  let ag!: ReactTestRenderer;
  await act(async () => {
    ag = create(el);
  });
  agaclar.push(ag);
  return ag;
};

describe('LFA Mini — combo sunucudan, P1X sözcüğü yok', () => {
  it('EN', async () => {
    await dil('en');
    useLFAStore.getState().applyStateUpdate({
      rawCombo: '1234', displayCombo: '1234', rawScore: '0', displayScore: '0',
      isOmegatsuActive: false, isOmegatsuTriggered: false, p1xEarned: '0', fireStacks: 0,
    });
    const m = metinler(await ciz(<LFAMiniScreen />));
    expect(m).toContain('1,234');
    expect(m).toContain('⚡ Ultimate');
    expect(m).toContain('🌙 Omegatsu Phase');
    expect(m.join('\n')).not.toMatch(/P1X|claim button|Formula/);
  });
  it('TR', async () => {
    await dil('tr');
    const m = metinler(await ciz(<LFAMiniScreen />));
    expect(m).toContain('📖 LFA Mini — Nasıl Oynanır?');
    expect(m).toContain('🌙 Omegatsu Fazı');
    expect(m.join('\n')).not.toMatch(/P1X|combo/);
  });
});

describe('LFA Classic — fire stack satırı sunucudan, idle sayacı yok', () => {
  it('EN: 🔥 Fire stacks + CPS/CPC ölçüm; ⚡ pencere dışında kapalı', async () => {
    await dil('en');
    useLFAStore.getState().applyStateUpdate({
      rawCombo: '50', displayCombo: '50', rawScore: '0', displayScore: '0',
      isOmegatsuActive: false, isOmegatsuTriggered: false, p1xEarned: '0', fireStacks: 4,
    });
    const ag = await ciz(<LFAScreen />);
    const m = metinler(ag);
    expect(m).toContain('🔥 FIRE STACKS'); // büyük harf çağrı yerinde `buyukHarf(…, 'dil')` (KARAR 110 e)
    expect(m).toEqual(expect.arrayContaining(['COMBO', 'CPS', 'CPT', 'SLOT 1']));
    expect(m).toContain('4');
    expect(m).toContain('50');
    expect(m.join('\n')).not.toMatch(/Idle reset|P1X/);
    // ⚡ gerçekten kapalı (yalnız erişilebilirlik bayrağı değil): dokunuş sunucuya gitmez.
    const giden: string[] = [];
    useLFAStore.getState().bagla(a => giden.push(a));
    // İç düğümler (Animated.View) rolü miras alır; `disabled` yalnız dokunulabilir sarmalayıcıda.
    const kapali = ag.root.findAll(
      n => n.props.accessibilityRole === 'button' && n.props.accessibilityState?.disabled === true && 'disabled' in n.props,
    );
    expect(kapali.length).toBeGreaterThan(0);
    expect(kapali.every(n => n.props.disabled === true)).toBe(true);
    await act(async () => {
      kapali.forEach(n => n.props.onPress?.());
    });
    expect(giden).toEqual([]); // store kapısı da kapalı
    useLFAStore.getState().bagla(null);
  });
  it('TR', async () => {
    await dil('tr');
    const m = metinler(await ciz(<LFAScreen />));
    expect(m).toContain('🔥 FIRE YIĞINI'); // İngilizce söz yerelsiz, Türkçe söz Türkçe kuralla (KARAR 110 e eki)
    expect(m.join('\n')).not.toMatch(/FİRE/);
    expect(m).toEqual(expect.arrayContaining(['KOMBO', 'YUVA 1'])); // TR katalog metni uygulama diliyle büyür (KARAR 110 e)
    expect(m.join('\n')).toMatch(/Zincir pencereleri/i);
    expect(m.join('\n')).not.toMatch(/P1X|Oto Sıfırlama/);
  });
});

describe('LFA Classic kataloğu sunucudan (KARAR 106 · Blok 299)', () => {
  const vektor = require('../../../sk/lfa/__tests__/__vektor__/sunucu-katalog.json');
  const seed = (kod: string) => vektor.katalog.find((k: { itemCode: string }) => k.itemCode === kod);
  const satir = (kod: string, id: string, level: number, equippedSlot: number | null) => ({
    id, itemCode: kod, name: seed(kod).name, description: seed(kod).description, imageUrl: seed(kod).imageUrl,
    metadata: {}, level, equippedSlot,
  });
  beforeEach(() => {
    mockKatalog.blueprints = vektor.blueprints;
    mockKatalog.esyalar = [satir('APS_MASTER', 'u-aps', 3, null), satir('ULTIMATE_MASTER', 'u-ult', 10, null)];
    mockKatalog.kusanili = [satir('APS_MASTER', 'u-aps', 3, 0), satir('ULTIMATE_MASTER', 'u-ult', 10, null)];
    mockKatalog.harita = [
      { itemCode: 'APS_MASTER', name: 'APS Master', imageUrl: '', sahip: true, kanallar: [vektor.lfaDusus] },
      { itemCode: 'OMEGATSU_MASTER', name: seed('OMEGATSU_MASTER').name, imageUrl: '', sahip: false, kanallar: [vektor.lfaDusus] },
    ];
    // Server künye ucu (Blok 313) aynası: şablon + motorun okuduğu sayı; sahipsizde uyuyan söz.
    const ks = vektor.kunyeSablon;
    const dolu = (kod: string, level: number, deger: number) => ({
      itemCode: kod, sahip: true, level, hal: 'DOLU', deger,
      cumle: { en: ks[kod].sablonEN.replace('{n}', String(deger)), tr: ks[kod].sablonTR.replace('{n}', String(deger)) },
    });
    mockKatalog.kunye = [
      dolu('APS_MASTER', 3, 3),
      dolu('ULTIMATE_MASTER', 10, 70),
      { itemCode: 'OMEGATSU_MASTER', sahip: false, level: null, hal: 'UYUYAN', deger: null,
        cumle: { en: ks.OMEGATSU_MASTER.uyuyanEN, tr: ks.OMEGATSU_MASTER.uyuyanTR } },
    ];
  });
  afterEach(() => {
    mockKatalog.blueprints = undefined;
    mockKatalog.esyalar = [];
    mockKatalog.kusanili = [];
    mockKatalog.harita = [];
    mockKatalog.kunye = [];
  });
  it('EN: yuva + sahip kart sunucu adı/açıklaması, stat Server etiketi; sahip olunmayan LFA düşüşü satırıyla; hayalet yok', async () => {
    await dil('en');
    const m = metinler(await ciz(<LFAScreen />));
    expect(m).toContain('APS Master'); // yuva + kart
    expect(m.filter(x => x === 'APS Master').length).toBe(2);
    expect(m).toContain(seed('APS_MASTER').description);
    // stat satırı = Server künye cümlesi (KARAR 106 S3 · 109)
    expect(m).toContain("Each APS adds +100% to a strike's combo, ceiling 3 APS.");
    expect(m).toContain('Lv.3');
    expect(m).toContain('Ultimate pays +70% Gold on top of your Virtual $ · up to 1,000 Gold a day.');
    expect(m).toContain('Omegatsu Master');
    expect(m).toContain('Not owned');
    expect(m).toContain(`${vektor.lfaDusus.ad} · ${vektor.lfaDusus.satir}\n${vektor.kunyeSablon.OMEGATSU_MASTER.uyuyanEN}`);
    expect(m.join('\n')).not.toMatch(/CPS Master|ITM_|Mugetsu|Max CPT|per 10 taps/i);
  });
  it('TR', async () => {
    await dil('tr');
    const m = metinler(await ciz(<LFAScreen />));
    expect(m).toContain('Her APS vuruşun kombosuna +%100 ekler — tavan 3 APS.');
    expect(m).toContain('Sv.3');
    expect(m).toContain("Ultimate, Sanal $'ının üstüne +%70 Gold öder · günde en çok 1.000 Gold.");
    expect(m).toContain('Sahip Değilsin');
    expect(m).toContain(`${vektor.lfaDusus.adTr} · ${vektor.lfaDusus.satirTr}\n${vektor.kunyeSablon.OMEGATSU_MASTER.uyuyanTR}`);
    expect(m.join('\n')).not.toMatch(/CPS Master|ITM_|Karanlık Usta|Mugetsu/i);
  });
  it('blueprint gelmezse (OFFLINE) liste boş — uydurma kart yok, yuva sunucudan durur', async () => {
    await dil('en');
    mockKatalog.blueprints = undefined;
    const m = metinler(await ciz(<LFAScreen />));
    expect(m).toContain('APS Master'); // yalnız yuva
    expect(m.filter(x => x === 'APS Master').length).toBe(1);
    expect(m).not.toContain('Not owned');
    expect(m).not.toContain('Omegatsu Master');
  });
});

describe('kutlama ve sonuç yalnız sunucunun sayısıyla, sanal $ (KARAR 52 g)', () => {
  it('EN: 1234 P1X → "virtual $12.34"', async () => {
    await dil('en');
    ultimateKutlamasi('1234');
    expect(mockAc).toHaveBeenCalledTimes(1);
    expect(mockAc.mock.calls[0][1]).toMatchObject({ title: '⚡ ULTIMATE', message: 'You earned virtual $12.34. Added to your wallet.' });
  });
  it('TR: 1234 P1X → "sanal $12,34"; Omegatsu sonucu sıralamaya sayılmadı', async () => {
    await dil('tr');
    ultimateKutlamasi('1234');
    expect(mockAc.mock.calls[0][1]).toMatchObject({ message: 'Sanal $12,34 kazandın. Cüzdanına eklendi.' });
    omegatsuBildirimi({
      score: '99', displayScore: '99', peakAPS: '7', dropTier: 'Basic',
      drop: { itemName: 'Fire', itemCode: 'ITM_104', imageUrl: null, level: 1, tierDisplay: 'Basic' },
      dailyP1xReward: '0', isFirstChainOfDay: false, ranked: false, rankedReason: 'APS_VARIANCE',
    });
    expect(mockAc.mock.calls[1][1]).toMatchObject({
      title: '🌙 OMEGATSU',
      message: 'Skor 99 · Zirve APS 7\nDüşüş: Fire (Basic)\nSıralamaya sayılmadı.', // KARAR 110 b (Blok 320)
    });
    expect(JSON.stringify(mockAc.mock.calls)).not.toMatch(/P1X/);
  });
});
