/**
 * LFA Laser — yerel oyunun etkisi yalnız lazerlerden (RN Blok 338 · KARAR 106 · 109 · 111).
 *
 * `LFA3Store`un üç eşya dalı (Prism ×1,5 · Critical %5 ×10 · Momentum +1 CPS / 60 sn) 1.3'ten beri
 * hiç ateşlenmedi: `equippedItems`e yazan kod 0. Server'ın motorunda bu sayılar yok (KARAR 111),
 * istemci Server'ı aşamaz. Cihazda eski sürümden kalmış (persist) bir `equippedItems` değeri olsa
 * bile dokunuş = CPT, saniye = CPS, çevrimdışı = CPS × süre. Yuva satırı Server'ın kuşanılı
 * listesini (`useEquippedLFAItems`, sheet'in kaynağı) çizer; HUD'da momentum dalı 0.
 */
import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';

jest.mock('../../../store/authStore', () => ({
  useAuthStore: Object.assign((sec: (s: unknown) => unknown) => sec({ user: { uid: 'u1' } }), {
    getState: () => ({ user: { uid: 'u1' } }),
  }),
}));
jest.mock('../../../store/sheetStore', () => ({ SheetAPI: { open: jest.fn(), close: jest.fn() } }));
const mockKusanili: { data: unknown[] } = { data: [] };
jest.mock('../../../hook/LFA/lfa.hook', () => ({
  useEquippedLFAItems: () => ({ data: { data: mockKusanili.data }, isLoading: false }),
  useEquipItem: () => ({ mutate: jest.fn(), isPending: false }),
  useUnequipItem: () => ({ mutate: jest.fn(), isPending: false }),
}));

import { useLFAGameStore } from '../LFA3Store';
import ItemSlots from '../../../components/LFAGame/ItemSlots';
import HUD from '../../../components/LFAGame/HUD';
import { LFAAnimatedProvider } from '../../../contexts/LFAAnimatedContext';

// Eski sürümden cihazda kalabilecek persist değeri (1.3 `LFAItem` biçimi; tip düşük tutulur).
const eskiEsya = (type: string, itemCode: string, name: string, equippedSlot: number) => ({
  id: itemCode,
  itemCode,
  name,
  metadata: {},
  equippedSlot,
  isActive: true,
  type,
  color: '#FFFFFF',
});
const ESKI_YUK = [
  eskiEsya('prism_refractor', 'PRISM_REFRACTOR', 'Prism Refractor', 0),
  eskiEsya('critical_overdrive', 'CRITICAL_OVERDRIVE', 'Critical Overdrive', 1),
  eskiEsya('momentum_lens', 'MOMENTUM_LENS', 'Momentum Lens', 2),
];

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const agaclar: ReactTestRenderer[] = [];
let zar: jest.SpyInstance;
beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-10-15T12:00:00Z'));
  useLFAGameStore.getState().resetGame();
  useLFAGameStore.setState({ equippedItems: ESKI_YUK } as never);
  zar = jest.spyOn(Math, 'random').mockReturnValue(0); // her zar «isabet» der
});
afterEach(() => {
  act(() => agaclar.splice(0).forEach(a => a.unmount()));
  zar.mockRestore();
  jest.useRealTimers();
  mockKusanili.data = [];
});

const metinler = (ag: ReactTestRenderer): string[] =>
  ag.root.findAllByType(Text).map(t => {
    const c = t.props.children;
    return (Array.isArray(c) ? c : [c]).filter(x => typeof x === 'string' || typeof x === 'number').join('');
  });

describe('LFA3Store — etki yalnız lazerlerden', () => {
  it('dokunuşta crit yok: zar 0 iken tap() = CPT, uçan yazı manual', () => {
    const s = useLFAGameStore.getState();
    expect(s.baseCpt).toBe(1);
    const kazanc = s.tap({ x: 10, y: 20 });
    expect(kazanc).toBe(1);
    const st = useLFAGameStore.getState();
    expect(st.combo).toBe(1);
    expect(st.floatingTexts.map(f => f.type)).toEqual(['manual']);
  });

  it('dokunuşta Prism çarpanı yok: CPT 4 → tap() = 4', () => {
    useLFAGameStore.setState({ combo: 1000 });
    useLFAGameStore.getState().purchaseLaser(7); // Plasma Cutter +3 CPT
    expect(useLFAGameStore.getState().baseCpt).toBe(4);
    expect(useLFAGameStore.getState().tap()).toBe(4);
  });

  it('saniyede Prism çarpanı yok: CPS 5 × 2 sn = 10', () => {
    useLFAGameStore.setState({ baseCps: 5, totalCps: 5, combo: 0 });
    useLFAGameStore.getState().tick(2);
    expect(useLFAGameStore.getState().combo).toBe(10);
  });

  it('momentum yok: 30 dokunuş CPS bonusu üretmez, totalCps = baseCps', () => {
    for (let i = 0; i < 30; i++) useLFAGameStore.getState().tap();
    const st = useLFAGameStore.getState();
    expect(st.momentumCpsBonus).toBe(0);
    expect(st.totalCps).toBe(st.baseCps);
  });

  it('eski persist momentum değeri CPS\'e eklenmez (lazer alımında totalCps = baseCps)', () => {
    useLFAGameStore.setState({ momentumCpsBonus: 7, combo: 100 });
    useLFAGameStore.getState().purchaseLaser(1);
    const st = useLFAGameStore.getState();
    expect(st.baseCps).toBe(1);
    expect(st.totalCps).toBe(1);
  });

  it('çevrimdışı birikim = baseCps × süre (Prism çarpanı yok)', () => {
    useLFAGameStore.setState({ baseCps: 3, totalCps: 3, lastTickTime: Date.now() - 10_000 });
    expect(useLFAGameStore.getState().calculateOfflineEarnings()).toEqual({ elapsed: 10, earned: 30 });
  });
});

describe('Yuva satırı Server\'dan (useEquippedLFAItems)', () => {
  it('kuşanılı eşya kendi yuvasında Server adıyla; kuşanılmamış eşya yuvada yok; boş yuva +', () => {
    mockKusanili.data = [
      { id: 'a', itemCode: 'APS_MASTER', name: 'APS Master', metadata: {}, equippedSlot: 2, level: 3 },
      { id: 'b', itemCode: 'PRISM_REFRACTOR', name: 'Prism Refractor', metadata: {}, equippedSlot: null, level: 1 },
    ];
    let ag!: ReactTestRenderer;
    act(() => {
      ag = create(<ItemSlots />);
    });
    agaclar.push(ag);
    const m = metinler(ag);
    expect(m).toContain('APS Master');
    expect(m).not.toContain('Prism Refractor');
    // persist'teki eski üçlü yuvaya çizilmez
    expect(m.join(' ')).not.toMatch(/Critical|Momentum/);
    expect(m.filter(x => x === '+')).toHaveLength(2);
  });
});

describe('HUD — momentum dalı yok', () => {
  it('eski persist momentum bonusu ve sayaç çizilmez', () => {
    useLFAGameStore.setState({ momentumCpsBonus: 5, baseCps: 2 });
    let ag!: ReactTestRenderer;
    act(() => {
      ag = create(
        <LFAAnimatedProvider>
          <HUD />
        </LFAAnimatedProvider>,
      );
    });
    agaclar.push(ag);
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    const hepsi = metinler(ag).join(' ');
    expect(hepsi).not.toMatch(/\(\+5\)|\+5/);
    expect(hepsi).not.toMatch(/MOMENTUM/i);
  });
});
