/**
 * Activity yerleşimi (kuyruk a8): DAILY QUESTS şeridi Activity'nin içinde, "quests"
 * çıpası (iOS `.id(SKRayKoku.dailyQuestsCipasi)`) çekmece varışında şeride kaydırır;
 * kapalıyken sıfır iz (Classic'te de, SK'de de aynı ekran). Yan kartlar yer tutucu.
 */
import React from 'react';
import { ScrollView } from 'react-native';

type Yanit = { data?: unknown; error?: { status?: number; message: string } };
const mockYanitlar: Record<string, Yanit> = {};
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } }),
    post: () => Promise.resolve({ error: { status: 404, message: 'yok' } }),
  },
}));
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: jest.fn() } }));
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));
const mockParams: { cipa?: string } = {};
const mockSetParams = jest.fn((p: { cipa?: string }) => Object.assign(mockParams, p));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useRoute: () => ({ params: mockParams }),
  useNavigation: () => ({ navigate: jest.fn(), setParams: mockSetParams }),
}));
jest.mock('../../src/hooks/useAppNavigation', () => ({
  useAppNavigation: () => ({ navigateTo: jest.fn(), navigation: { navigate: jest.fn(), setParams: mockSetParams } }),
}));
const bos = (id: string) => () => {
  const { View: V } = require('react-native');
  return <V testID={id} />;
};
jest.mock('../../src/screens/ActivityScreen/components/AccountInfo', () => bos('kart-account'));
jest.mock('../../src/screens/ActivityScreen/components/PnlStats', () => bos('kart-pnl'));
jest.mock('../../src/screens/ActivityScreen/components/KahramanKarti', () => bos('kart-kahraman'));
jest.mock('../../src/screens/ActivityScreen/components/TrueMindKarti', () => bos('kart-truemind'));
jest.mock('../../src/screens/ActivityScreen/components/EkipmanBolumu', () => bos('kart-ekipman'));
jest.mock('../../src/screens/ActivityScreen/components/LfaCard', () => bos('kart-lfa'));
jest.mock('../../src/screens/ActivityScreen/components/SignalCard', () => bos('kart-signal'));
jest.mock('../../src/screens/ActivityScreen/components/CryptoMarketCard', () => bos('kart-market'));
jest.mock('../../src/screens/ActivityScreen/components/EkstraKartlar/OrderVarligiKarti', () => bos('kart-order'));
jest.mock('../../src/screens/ActivityScreen/components/EkstraKartlar/GunlukGorevKarti', () => bos('kart-gunluk'));
jest.mock('../../src/screens/ActivityScreen/components/EkstraKartlar/OyunModulleriKarti', () => bos('kart-oyun'));
jest.mock('../../src/components/LFA/SlashFX', () => ({ SlashFXContainer: () => null }));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: jest.fn() }), {
    getState: () => ({ setActiveModule: jest.fn() }),
  }),
}));
jest.mock('../../src/sk/hesap/SkHesapBaglaSheet', () => ({ SkHesapBaglaSheet: () => null }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import ActivityScreen from '../../src/screens/ActivityScreen';
import { QUEST_CIPASI, useQuestDurumu } from '../../src/store/questStore';
import { TRUE_MIND_CIPASI } from '../../src/sk/ekranlar/aktivite/trueMind';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const EV = { available: true, serverNow: '2026-10-08T10:00:00.000Z', quests: [] };
let agac: ReactTestRenderer.ReactTestRenderer | undefined;
beforeEach(() => {
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  delete mockParams.cipa;
  mockSetParams.mockClear();
  useQuestDurumu.setState({ home: undefined, claimingCode: undefined, justClaimedCode: undefined, hesapBaglaAcik: false, sonOkuma: undefined });
});
afterEach(() => {
  act(() => agac?.unmount());
  agac = undefined;
});

const kur = async () => {
  await act(async () => {
    agac = ReactTestRenderer.create(<ActivityScreen />);
  });
  for (let i = 0; i < 4; i++) await act(async () => { await Promise.resolve(); });
  return agac!;
};
const id = (a: ReactTestRenderer.ReactTestRenderer, t: string) => a.root.findAll(n => n.props.testID === t);
const sira = (a: ReactTestRenderer.ReactTestRenderer) =>
  a.root
    .findAll(n => typeof n.props.testID === 'string' && /^(kart-|activity-quest-cipasi$)/.test(n.props.testID) && typeof n.type === 'string')
    .map(n => n.props.testID as string);

it('şerit Activity\'de, True Position (PnL) kartının ardında, LFA kartından önce', async () => {
  mockYanitlar['GET /quests/home'] = { data: EV };
  const a = await kur();
  expect(id(a, 'quest-serit-bos').length).toBeGreaterThan(0);
  const s = sira(a);
  expect(s.indexOf('activity-quest-cipasi')).toBe(s.indexOf('kart-pnl') + 1);
  // Blok 158 — iOS `ActivityExtrasNavSection`: Quest → ORDER PRESENCE → DAILY CHALLENGE → … → GAME MODULES (son).
  expect(s.indexOf('kart-order')).toBe(s.indexOf('activity-quest-cipasi') + 1);
  expect(s.indexOf('kart-gunluk')).toBe(s.indexOf('kart-order') + 1);
  expect(s.indexOf('kart-lfa')).toBe(s.indexOf('kart-gunluk') + 1);
  expect(s[s.length - 1]).toBe('kart-oyun');
  // Blok 144 — kahraman kartı (iOS `CharacterHeroCard`): AccountInfo'dan sonra, True Position'dan önce.
  expect(s.indexOf('kart-kahraman')).toBe(s.indexOf('kart-account') + 1);
  // Blok 147 — iOS sırası: kahraman → TRUE MIND → EQUIPMENT → True Position.
  expect(s.indexOf('kart-truemind')).toBe(s.indexOf('kart-kahraman') + 1);
  expect(s.indexOf('kart-ekipman')).toBe(s.indexOf('kart-truemind') + 1);
  expect(s.indexOf('kart-pnl')).toBe(s.indexOf('kart-ekipman') + 1);
});

it('kapalı sunucu → sıfır iz (sarmalayıcının içi boş, Activity\'nin geri kalanı yerinde)', async () => {
  mockYanitlar['GET /quests/home'] = { data: { available: false, serverNow: 'x' } };
  const a = await kur();
  const sarma = id(a, 'activity-quest-cipasi').find(n => typeof n.type === 'string')!;
  expect(sarma.findAll(n => typeof n.type === 'string' && n !== sarma)).toHaveLength(0);
  expect(id(a, 'quest-serit').length + id(a, 'quest-serit-bos').length).toBe(0);
  for (const k of ['kart-account', 'kart-kahraman', 'kart-truemind', 'kart-ekipman', 'kart-pnl', 'kart-order', 'kart-gunluk', 'kart-lfa', 'kart-signal', 'kart-market', 'kart-oyun']) expect(id(a, k).length).toBeGreaterThan(0);
});

it('çıpa "quests" → şeridin y\'sine kayar ve çıpayı tüketir; çıpasız açılışta kaymaz', async () => {
  mockYanitlar['GET /quests/home'] = { data: EV };
  let a = await kur();
  // RN jest ScrollView sahtesi `scrollTo`yu örnek yöntemi olarak taşır (ref = bu örnek).
  const scrollTo = () => a.root.findByType(ScrollView).instance.scrollTo as jest.Mock;
  const sarma = () => id(a, 'activity-quest-cipasi').find(n => typeof n.props.onLayout === 'function')!;
  scrollTo().mockClear(); // örnek yöntemi prototipte: önceki testlerin çağrıları sayılmasın
  await act(async () => { sarma().props.onLayout({ nativeEvent: { layout: { x: 0, y: 420, width: 300, height: 80 } } }); });
  expect(scrollTo()).not.toHaveBeenCalled();
  act(() => a.unmount());

  mockParams.cipa = QUEST_CIPASI;
  a = await kur();
  await act(async () => { sarma().props.onLayout({ nativeEvent: { layout: { x: 0, y: 420, width: 300, height: 80 } } }); });
  expect(scrollTo()).toHaveBeenCalledWith({ y: 420, animated: true });
  expect(mockSetParams).toHaveBeenCalledWith({ cipa: undefined });
});

it('çıpa "trueMind" (Blok 147) → TRUE MIND sarmalayıcısının y\'sine kayar ve çıpayı tüketir', async () => {
  mockYanitlar['GET /quests/home'] = { data: EV };
  mockParams.cipa = TRUE_MIND_CIPASI;
  const a = await kur();
  const scrollTo = () => a.root.findByType(ScrollView).instance.scrollTo as jest.Mock;
  scrollTo().mockClear();
  const sarma = id(a, 'activity-truemind-cipasi').find(n => typeof n.props.onLayout === 'function')!;
  await act(async () => { sarma.props.onLayout({ nativeEvent: { layout: { x: 0, y: 610, width: 300, height: 200 } } }); });
  expect(scrollTo()).toHaveBeenCalledWith({ y: 610, animated: true });
  expect(mockSetParams).toHaveBeenCalledWith({ cipa: undefined });
  act(() => a.unmount());
});
