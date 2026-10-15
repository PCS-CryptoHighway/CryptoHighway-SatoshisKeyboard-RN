/**
 * U3 render — LFA Badge ekranı + Activity rozet yuvası, EN + TR, çizilmiş
 * ağaçtan okunur (cihaz karesi ölçülemediğinde metin kanıtı).
 *   D2 Gold bonusu + tavan · D5 seçici yalnız sunucunun sahip-olunan listesi ·
 *   D6 pasif satırı · D7 uyku toast'ı bir kez · D8 passive_not_owned · D9 kural.
 */
import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';
import type { BadgeSlotResponse, BadgeStatusResponse } from '../../../services/lfa/lfa.types';

const mockDurum: {
  badge: BadgeStatusResponse | null;
  slot: BadgeSlotResponse | null;
  /** Oyuncunun LFA eşyaları (sunucunun LFA eşya ucu `items/game/lfa`, yalnız quantity > 0) — ad kaynağı (KARAR 105). */
  esyalar: Array<{ id?: string; itemCode: string; name: string }>;
  /** Sunucunun envanter haritası (`items/harita`): sahip olunmayan kart + kanal. */
  harita: unknown[];
  secim: { isError: boolean; isPending: boolean; error: unknown; mutate: jest.Mock };
} = {
  badge: null,
  slot: null,
  esyalar: [],
  harita: [],
  secim: { isError: false, isPending: false, error: null, mutate: jest.fn() },
};
const mockAc = jest.fn();

jest.mock('../../../hook/LFA/lfa.hook', () => ({
  useBadgeStatus: () => ({ data: mockDurum.badge, isLoading: false }),
  useLFAGameItems: () => ({ data: { data: mockDurum.esyalar }, isLoading: false }),
  useEquippedLFAItems: () => ({ data: { data: [] } }),
  useEquipItem: () => ({ mutate: jest.fn() }),
  useUnequipItem: () => ({ mutate: jest.fn() }),
  useLfaBadgeSlot: () => ({ data: mockDurum.slot }),
  useSelectLfaBadgePassive: () => mockDurum.secim,
  useEnvanterHaritasi: () => ({ data: { data: mockDurum.harita } }),
}));
// KARAR 106 (Blok 299): set listesi Server kataloğundan — blueprint vektörü Server `item.blueprint.ts` aynası.
jest.mock('../../../hook/refinement/useRefinement', () => ({
  useRefinementBlueprints: () => ({ data: require('./__vektor__/sunucu-katalog.json').blueprints }),
}));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ goBack: jest.fn() }) }));
jest.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: jest.fn() }) }));
jest.mock('../../../store/sheetStore', () => ({ SheetAPI: { open: (...a: unknown[]) => mockAc(...a) } }));
jest.mock('../../../store/authStore', () => ({
  useAuthStore: (sec: (s: unknown) => unknown) => sec({ user: { uid: 'u1' } }),
}));
jest.mock('../../../components/BackHeader', () => () => null);
jest.mock('../../../hook/profile/profile.hook', () => ({
  useProfile: () => ({ data: { name: 'p' } }),
  useWallet: () => ({ data: undefined }),
}));
jest.mock('../../../screens/ActivityScreen/hooks/useShowcase', () => ({ useShowcaseQuery: () => ({ data: [] }) }));
jest.mock('../../../hooks/useAppNavigation', () => ({ useAppNavigation: () => ({ navigateTo: jest.fn() }) }));

import LfaEquipmentScreen from '../../../screens/LfaEquipmentScreen';
import AccountInfo from '../../../screens/ActivityScreen/components/AccountInfo';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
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

const agaclar: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
});

const ciz = async (el: React.ReactElement): Promise<ReactTestRenderer> => {
  let ag!: ReactTestRenderer;
  await act(async () => {
    ag = create(el);
  });
  agaclar.push(ag);
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
  return ag;
};

const rozet = (o: Partial<NonNullable<BadgeStatusResponse['activeBadge']>> = {}): BadgeStatusResponse => ({
  setComplete: true,
  setItems: [
    { itemCode: 'FIRE_MASTER', equipped: true },
    { itemCode: 'APS_MASTER', equipped: true },
    { itemCode: 'OMEGATSU_MASTER', equipped: true },
  ],
  activeBadge: {
    setId: 'LFA_CORE_SET',
    itemCode: 'ULTIMATE_MASTER',
    displayName: 'ULTIMATE_MASTER Badge',
    description: 'Paragon 1030 — Frame Level 3',
    passives: { usdMultiplier: 70 },
    passiveLevel: 10,
    passiveState: 'ACTIVE',
    ...o,
  },
});

const yuva = (o: Partial<BadgeSlotResponse> = {}): BadgeSlotResponse => ({
  slot: 1,
  gameSlug: 'lfa',
  setComplete: true,
  paragon: 1030,
  frameLevel: 3,
  equippedItems: [],
  availablePassives: ['PRISM_REFRACTOR', 'ULTIMATE_MASTER'],
  selectedPassive: 'ULTIMATE_MASTER',
  passives: { usdMultiplier: 70 },
  passiveLevel: 10,
  passiveState: 'ACTIVE',
  ...o,
});

const SAHIP = [
  { id: 'u-prism', itemCode: 'PRISM_REFRACTOR', name: 'Prism Refractor' },
  { id: 'u-ult', itemCode: 'ULTIMATE_MASTER', name: 'Ultimate Master' },
];

beforeEach(async () => {
  mockAc.mockClear();
  mockDurum.esyalar = SAHIP;
  mockDurum.harita = [];
  mockDurum.secim = { isError: false, isPending: false, error: null, mutate: jest.fn() };
  await AsyncStorage.clear();
});

describe('LFA Badge — ACTIVE Ultimate', () => {
  it('EN: pasif satırı + Gold bonusu tavanlı; "USD Multiplier" yok', async () => {
    await dil('en');
    mockDurum.badge = rozet();
    mockDurum.slot = yuva();
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('Ultimate Master · Lv 10 · ACTIVE');
    expect(m).toContain('Gold bonus +70% · up to 1,000 Gold a day');
    expect(m.join('\n')).not.toMatch(/Multiplier|×70/);
    // D5 — seçici yalnız sunucunun listesi; sahip olunmayan eşya yok
    expect(m).toContain('Select Badge Passive');
    expect(m).toContain("Choose an item you own; it works at that item's own level.");
    expect(m).toContain('Prism Refractor');
    expect(m).not.toContain('Omegatsu Master');
    // seçici set eşyalarını (sahip olunmayan) eklemez — ne adla ne kodla (sanal_dolar M27)
    expect(m.join('\n')).not.toMatch(/FIRE_MASTER|APS_MASTER|OMEGATSU_MASTER/);
    expect(mockAc).not.toHaveBeenCalled();
  });
  it('TR', async () => {
    await dil('tr');
    mockDurum.badge = rozet();
    mockDurum.slot = yuva();
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('Ultimate Master · Seviye 10 · AKTİF');
    expect(m).toContain('Gold bonusu +%70 · günde en çok 1.000 Gold');
    expect(m).toContain('Rozet pasifini seç');
  });
});

describe('LFA Badge — DORMANT', () => {
  it('EN: ASLEEP + açıklama, Gold satırı yok, toast bir kez', async () => {
    await dil('en');
    mockDurum.badge = rozet({ passiveLevel: null, passiveState: 'DORMANT', passives: {} });
    mockDurum.slot = yuva({ availablePassives: ['PRISM_REFRACTOR'], passiveLevel: null, passiveState: 'DORMANT', passives: null });
    // Uyuyan pasif sahip olunmuyor → envanterde yok → sunucu adı yok → kod olduğu gibi (KARAR 105; ad uydurulmaz).
    mockDurum.esyalar = [SAHIP[0]];
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('ULTIMATE_MASTER · ASLEEP');
    expect(m).toContain("You don't own this item. It wakes when you do.");
    expect(m.join('\n')).not.toMatch(/Gold bonus|Ultimate Master ·/);
    // uyuyan seçim listede kalır (silinmez), sahip olunan diğerleri seçilebilir (adı sunucudan)
    expect(m.filter(x => x === 'ULTIMATE_MASTER')).toHaveLength(1);
    expect(m).toContain('Prism Refractor');
    expect(mockAc).toHaveBeenCalledTimes(1);
    expect(mockAc.mock.calls[0][1]).toMatchObject({
      title: 'Your badge passive is asleep',
      message: "Your badge passive ULTIMATE_MASTER is asleep: you don't own it. It wakes when you do.",
    });
    // ikinci görüş: toast yok
    await ciz(<LfaEquipmentScreen />);
    expect(mockAc).toHaveBeenCalledTimes(1);
  });
  it('TR', async () => {
    await dil('tr');
    mockDurum.badge = rozet({ passiveLevel: null, passiveState: 'DORMANT', passives: {} });
    mockDurum.slot = yuva({ passiveLevel: null, passiveState: 'DORMANT', passives: null });
    mockDurum.esyalar = [SAHIP[0]];
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('ULTIMATE_MASTER · UYUYOR');
    expect(m).toContain('Bu eşya sende yok. Edindiğinde uyanır.');
  });
});

describe('LFA Badge — D8 · D9', () => {
  it('passive_not_owned EN/TR', async () => {
    mockDurum.badge = rozet();
    mockDurum.slot = yuva();
    mockDurum.secim = { isError: true, isPending: false, error: { code: 'PASSIVE_NOT_OWNED' }, mutate: jest.fn() };
    await dil('en');
    expect(metinler(await ciz(<LfaEquipmentScreen />))).toContain("Passive Failed: You don't own this item.");
    await dil('tr');
    expect(metinler(await ciz(<LfaEquipmentScreen />))).toContain('Pasif seçilemedi: Bu eşya sende yok.');
  });
  it('kilitli rozet canlı kuralı söyler (EN/TR)', async () => {
    mockDurum.badge = { setComplete: false, setItems: [], activeBadge: null };
    mockDurum.slot = null;
    await dil('en');
    expect(metinler(await ciz(<LfaEquipmentScreen />))).toContain(
      "Equip any 3 LFA items to unlock this badge. Choose one item you own as a passive; it works at that item's own level.",
    );
    await dil('tr');
    expect(metinler(await ciz(<LfaEquipmentScreen />))).toContain(
      'Rozeti açmak için herhangi 3 LFA eşyasını kuşan. Pasif olarak sahip olduğun bir eşyayı seç; o eşyanın kendi seviyesinde çalışır.',
    );
  });
  it('seçim sunucuya eşya koduyla gider', async () => {
    await dil('en');
    mockDurum.badge = rozet();
    mockDurum.slot = yuva();
    const ag = await ciz(<LfaEquipmentScreen />);
    const satir = ag.root.findAll(n => n.props.accessibilityRole === 'button' && n.props.accessibilityState?.selected === false);
    await act(async () => {
      satir[0].props.onPress();
    });
    expect(mockDurum.secim.mutate).toHaveBeenCalledWith('PRISM_REFRACTOR');
  });
});

describe('Activity rozet yuvası', () => {
  it('Ultimate: "+70% Gold" (eski "70×" değil) · TR "+%70 Gold"', async () => {
    mockDurum.badge = rozet();
    await dil('en');
    let m = metinler(await ciz(<AccountInfo />));
    expect(m).toContain('+70% Gold');
    expect(m).not.toContain('70×');
    await dil('tr');
    m = metinler(await ciz(<AccountInfo />));
    expect(m).toContain('+%70 Gold');
  });
  it('uyuyan pasif: ASLEEP', async () => {
    await dil('en');
    mockDurum.badge = rozet({ passiveLevel: null, passiveState: 'DORMANT', passives: {} });
    expect(metinler(await ciz(<AccountInfo />))).toContain('ASLEEP');
  });
});

describe('LFA Badge — sunucu passiveName (Server Blok 304 · KARAR 105)', () => {
  it('EN: uyuyan pasif listede yok ama sunucu adı gelir → satır + toast katalog adıyla; sabit rozet adı yok', async () => {
    await dil('en');
    mockDurum.badge = rozet({ passiveLevel: null, passiveState: 'DORMANT', passives: {}, passiveName: 'Ultimate Master' });
    mockDurum.slot = yuva({ availablePassives: ['PRISM_REFRACTOR'], passiveLevel: null, passiveState: 'DORMANT', passives: null });
    mockDurum.esyalar = [SAHIP[0]];
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('Ultimate Master · ASLEEP');
    expect(m).not.toContain('ULTIMATE_MASTER · ASLEEP');
    expect(mockAc.mock.calls[0][1]).toMatchObject({
      message: "Your badge passive Ultimate Master is asleep: you don't own it. It wakes when you do.",
    });
    expect(m.join('\n')).not.toMatch(/Ultimate Master Paragon/);
  });
  it('rozet adı yoksa ekran başlığı (uydurma «Ultimate Master Paragon» değil)', async () => {
    await dil('en');
    mockDurum.badge = { ...rozet(), activeBadge: { ...rozet().activeBadge!, displayName: undefined as unknown as string } };
    mockDurum.slot = yuva();
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m.join('\n')).not.toMatch(/Ultimate Master Paragon/);
    expect(m).toContain('LFA Badge');
  });
  it('Activity rozet kartı: passiveName önce', async () => {
    await dil('en');
    mockDurum.badge = rozet({ passiveLevel: null, passiveState: 'DORMANT', passives: {}, passiveName: 'Ultimate Master' });
    mockDurum.esyalar = [SAHIP[0]];
    expect(metinler(await ciz(<AccountInfo />))).toContain('ASLEEP');
    // AccountInfo listesinde pasif yok → toast adı yalnız sunucunun passiveName'inden
    expect(mockAc.mock.calls[0][1]).toMatchObject({
      message: "Your badge passive Ultimate Master is asleep: you don't own it. It wakes when you do.",
    });
  });
});

describe('LFA Equipment — set listesi Server kataloğundan (KARAR 106 · Blok 299)', () => {
  const vektor = require('./__vektor__/sunucu-katalog.json');
  const omega = vektor.katalog.find((k: { itemCode: string }) => k.itemCode === 'OMEGATSU_MASTER');
  it('EN: sahip olunanlar Equip ile; sahip olunmayan sunucu adı + LFA düşüşü satırı + None; hayalet üçlü yok', async () => {
    await dil('en');
    mockDurum.badge = { setComplete: false, setItems: [], activeBadge: null } as unknown as BadgeStatusResponse;
    mockDurum.slot = null;
    mockDurum.harita = [{ itemCode: 'OMEGATSU_MASTER', name: omega.name, imageUrl: '', sahip: false, kanallar: [vektor.lfaDusus] }];
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('Set Items');
    expect(m).toContain('Prism Refractor');
    expect(m).toContain('Ultimate Master');
    expect(m.filter(x => x === 'Equip')).toHaveLength(2);
    expect(m).toContain('Omegatsu Master');
    expect(m).toContain(`${vektor.lfaDusus.ad} · ${vektor.lfaDusus.satir}`);
    expect(m).toContain('None');
    // üç yuva kuşanılı satırlardan: boş yuvalar "Tap to equip"
    expect(m.filter(x => x === 'Tap to equip')).toHaveLength(3);
    expect(m.join('\n')).not.toMatch(/ITM_|CPS_MASTER|MUGETSU_MASTER|CPS Master|Mugetsu/);
  });
  it('TR', async () => {
    await dil('tr');
    mockDurum.badge = { setComplete: false, setItems: [], activeBadge: null } as unknown as BadgeStatusResponse;
    mockDurum.slot = null;
    mockDurum.harita = [{ itemCode: 'OMEGATSU_MASTER', name: omega.name, imageUrl: '', sahip: false, kanallar: [vektor.lfaDusus] }];
    const m = metinler(await ciz(<LfaEquipmentScreen />));
    expect(m).toContain('Set Eşyaları');
    expect(m.filter(x => x === 'Kuşan')).toHaveLength(2);
    expect(m).toContain(`${vektor.lfaDusus.adTr} · ${vektor.lfaDusus.satirTr}`);
    expect(m).toContain('Yok');
  });
});
