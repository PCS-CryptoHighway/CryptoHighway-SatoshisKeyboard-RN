/**
 * A-12 · SK ekran dalları (Pro · Item Terminal · Activity).
 * Ölçülen: plan §0.3 Pro KARAR'ları (piyasa pili, tuş adları, KEY OFFLINE ve
 * Long/Short yok, beslemesiz Long/Short sönük, LIVE · VIRTUAL $), Item
 * Terminal COINS · OFFERS + resmi vitrin, Activity iki katman kartları, ve
 * Classic dalının (filtre / matris / 1.3 kartı) yerinde kaldığı.
 * Ağır CH içerikleri yer tutucu; dallanma ve metin gerçek.
 */
import React from 'react';
import { Text, View } from 'react-native';
import renderer, { act } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => true,
  useNavigation: () => ({ navigate: jest.fn(), canGoBack: () => false, goBack: jest.fn() }),
  useFocusEffect: jest.fn(),
}));

const yerTutucu = (id: string) => () => <View testID={id} />;
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/SymbolStats', () => yerTutucu('ch-symbol-stats'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar', () => yerTutucu('ch-upnl'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/Chart', () => yerTutucu('ch-chart'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet', () => yerTutucu('ch-realize'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/TradesFilter', () => yerTutucu('ch-trades-filter'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent/components/TradeList', () => {
  const R = require('react');
  const { View: V } = require('react-native');
  return R.forwardRef((p: { ListHeaderComponent?: React.ReactElement }, _ref: unknown) => (
    <V testID="ch-trade-list">{p.ListHeaderComponent}</V>
  ));
});
jest.mock('../../src/screens/TerminalScreen/Contents/MerchantContent', () => yerTutucu('ch-merchant'));
jest.mock('../../src/screens/TerminalScreen/Contents/CaravanContent', () => yerTutucu('ch-caravan'));
jest.mock('../../src/screens/TerminalScreen/Contents/SignalContent', () => yerTutucu('ch-signal'));
jest.mock('../../src/screens/TerminalScreen/Contents/CryptoContent', () => yerTutucu('ch-crypto'));
jest.mock('../../src/screens/TerminalScreen/components/TerminalFilter', () => yerTutucu('ch-terminal-filter'));
jest.mock('../../src/screens/ProScreen/components/ProLockedScreen', () => yerTutucu('ch-pro-matris'));
jest.mock('../../src/hook/profile/profile.hook', () => ({ useWallet: () => ({ data: { strategyMode: 'BARBELL' } }) }));
jest.mock('../../src/hook/market/market.hook', () => ({ useMarketFeed: () => ({ data: { pages: [{ count: 3 }] } }) }));
jest.mock('../../src/hook/signal.hook', () => ({ useSignalPositions: () => ({ data: { count: 2 } }) }));

const ticker = { durum: 'LIVE' as 'LIVE' | 'BEKLIYOR' | 'OFFLINE' };
const tickerIstenen: (string | null | undefined)[] = [];
jest.mock('../../src/hook/useLiveTicker', () => ({
  useLiveTicker: (s?: string | null) => {
    tickerIstenen.push(s);
    return { price: 1, formattedPrice: '1', changePercent: 0, isFallback: false, durum: ticker.durum };
  },
}));

import { useFlagsStore } from '../../src/store/flagsStore';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import ProScreen from '../../src/screens/ProScreen';
import TerminalScreen from '../../src/screens/TerminalScreen';
import CryptoMarketCard from '../../src/screens/ActivityScreen/components/CryptoMarketCard';
import SignalCard from '../../src/screens/ActivityScreen/components/SignalCard';
import { useTerminalStore } from '../../src/screens/TerminalScreen/store/terminalStore';
import { PRO_PIYASALARI, beslemeDurumu } from '../../src/sk/ekran/ekranlar/SkProGovde';
import { etiketSade } from '../../src/sk/ekran/ekranlar/SkActivityKartlari';

const ciz = (el: React.ReactElement) => {
  let t!: renderer.ReactTestRenderer;
  act(() => {
    t = renderer.create(el);
  });
  return t;
};
const metinler = (t: renderer.ReactTestRenderer) =>
  t.root.findAllByType(Text).map(n => ([] as unknown[]).concat(n.props.children).join(''));
const var_ = (t: renderer.ReactTestRenderer, id: string) =>
  t.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length > 0;
const tus = (t: renderer.ReactTestRenderer, id: string) =>
  t.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0];

const kabuk = (k: 'classic' | 'sk') => act(() => {
      useFlagsStore.setState({ kabuk: k });
    });

describe('Pro piyasa tablosu (plan §0.3)', () => {
  it('BTC → [BTC] · ETH → [ETH · PAXG] · SOL → [SOL · KEY]', () => {
    expect(PRO_PIYASALARI).toEqual({ BTC: ['BTC'], ETH: ['ETH', 'PAXG'], SOL: ['SOL', 'KEY'] });
  });
  it('besleme durumu dürüst: LIVE · CONNECTING · OFFLINE', () => {
    expect(beslemeDurumu('LIVE')).toBe('canli');
    expect(beslemeDurumu('BEKLIYOR')).toBe('baglaniyor');
    expect(beslemeDurumu('OFFLINE')).toBe('cevrimdisi');
  });
});

describe('ProScreen', () => {
  beforeEach(() => {
    ticker.durum = 'LIVE';
    tickerIstenen.length = 0;
  });
  it('Classic: 1.3 matris ekranı, SK gövdesi YOK', () => {
    kabuk('classic');
    const t = ciz(<ProScreen />);
    expect(var_(t, 'ch-pro-matris')).toBe(true);
    expect(var_(t, 'sk-pro-govde')).toBe(false);
  });
  it('SK · BTC canlı: başlık, LIVE + VIRTUAL $, üç tuş açık, filigran', () => {
    kabuk('sk');
    act(() => {
      useSkDurum.setState({ proCoin: 'BTC' });
    });
    const t = ciz(<ProScreen />);
    const m = metinler(t);
    expect(m).toEqual(
      expect.arrayContaining([
        'MARKET OPS · BLOCKCHAIN',
        'LIVE',
        'VIRTUAL $',
        'REINFORCE',
        'Long',
        'ATTACK',
        'Short',
        'ACTION',
        'Realize All',
        'LIVE DATA · VIRTUAL $',
      ]),
    );
    expect(var_(t, 'ch-chart')).toBe(true);
    expect(tus(t, 'sk-pro-reinforce').props.accessibilityState).toMatchObject({ disabled: false });
    expect(useTerminalStore.getState()).toBeDefined();
  });
  it('SK · besleme yokken Long/Short sönük, ACTION açık', () => {
    kabuk('sk');
    ticker.durum = 'OFFLINE';
    act(() => {
      useSkDurum.setState({ proCoin: 'ETH' });
    });
    const t = ciz(<ProScreen />);
    expect(metinler(t)).toContain('OFFLINE');
    expect(tus(t, 'sk-pro-reinforce').props.accessibilityState).toMatchObject({ disabled: true });
    expect(tus(t, 'sk-pro-attack').props.accessibilityState).toMatchObject({ disabled: true });
    expect(tus(t, 'sk-pro-action').props.accessibilityState).toMatchObject({ disabled: false });
  });
  it('SK · KEY (h.42): OFFLINE + tek satır, Long/Short ÇİZİLMEZ, besleme istenmez', () => {
    kabuk('sk');
    act(() => {
      useSkDurum.setState({ proCoin: 'SOL', proPiyasa: 'KEY' } as never);
    });
    const t = ciz(<ProScreen />);
    expect(var_(t, 'sk-pro-piyasa-KEY')).toBe(true);
    expect(metinler(t)).toEqual(expect.arrayContaining(['OFFLINE', 'Opens with the real market']));
    expect(var_(t, 'sk-pro-reinforce')).toBe(false);
    expect(var_(t, 'sk-pro-attack')).toBe(false);
    expect(var_(t, 'sk-pro-action')).toBe(true);
    expect(var_(t, 'ch-chart')).toBe(false);
    expect(tickerIstenen.every(s => s === null)).toBe(true);
  });
  it('SK · geçersiz piyasa coin\'e düşer (ETH\'de KEY yok)', () => {
    kabuk('sk');
    act(() => {
      useSkDurum.setState({ proCoin: 'ETH', proPiyasa: 'KEY' } as never);
    });
    const t = ciz(<ProScreen />);
    expect(var_(t, 'sk-pro-piyasa-KEY')).toBe(false);
    expect(var_(t, 'ch-chart')).toBe(true);
  });
});

describe('TerminalScreen', () => {
  it('Classic: dört modüllü filtre aynen', () => {
    kabuk('classic');
    act(() => {
      useTerminalStore.setState({ activeModule: 'item' });
    });
    const t = ciz(<TerminalScreen />);
    expect(var_(t, 'ch-terminal-filter')).toBe(true);
    expect(var_(t, 'ch-merchant')).toBe(true);
  });
  it('SK · Item Terminal: COINS · OFFERS pili, filtre yok, OFFERS = Item modülü', () => {
    kabuk('sk');
    act(() => {
      useTerminalStore.setState({ activeModule: 'item' });
    });
    const t = ciz(<TerminalScreen />);
    expect(var_(t, 'ch-terminal-filter')).toBe(false);
    expect(metinler(t)).toEqual(expect.arrayContaining(['COINS', 'OFFERS', 'Official store ›']));
    expect(var_(t, 'ch-merchant')).toBe(true);
  });
  it('SK · COINS dürüst boş + OFFLINE; resmi vitrin CARAVAN · OFFICIAL', () => {
    kabuk('sk');
    act(() => {
      useTerminalStore.setState({ activeModule: 'item' });
    });
    const t = ciz(<TerminalScreen />);
    act(() => t.root.findAll(n => n.props.testID === 'sk-terminal-pil-coins' && n.props.onPress)[0].props.onPress());
    expect(metinler(t)).toEqual(expect.arrayContaining(['OFFLINE', 'No coin markets yet.']));
    expect(var_(t, 'ch-merchant')).toBe(false);
    act(() => t.root.findAll(n => n.props.testID === 'sk-terminal-resmi' && n.props.onPress)[0].props.onPress());
    expect(metinler(t)).toContain('CARAVAN · OFFICIAL');
    expect(var_(t, 'ch-caravan')).toBe(true);
    expect(useTerminalStore.getState().activeModule).toBe('caravan');
  });
  it('SK · Signal dünyası: yalnız Signal içeriği; crypto → Pro gövdesi', () => {
    kabuk('sk');
    act(() => {
      useTerminalStore.setState({ activeModule: 'signal' });
    });
    let t = ciz(<TerminalScreen />);
    expect(var_(t, 'ch-signal')).toBe(true);
    expect(var_(t, 'ch-terminal-filter')).toBe(false);
    act(() => {
      useTerminalStore.setState({ activeModule: 'crypto' });
    });
    t = ciz(<TerminalScreen />);
    expect(var_(t, 'sk-pro-govde')).toBe(true);
  });
});

describe('Activity kartları', () => {
  it('Classic: 1.3 kartı (açıklama cümlesi yerinde)', () => {
    kabuk('classic');
    const t = ciz(<CryptoMarketCard onPress={jest.fn()} />);
    expect(metinler(t)).toContain('activity.cryptoMarketCard.description');
  });
  it('SK: başlık + VIRTUAL $ + tek satır + değer; açıklama cümlesi YOK', () => {
    kabuk('sk');
    const t = ciz(<CryptoMarketCard onPress={jest.fn()} />);
    const m = metinler(t);
    expect(m).toEqual(
      expect.arrayContaining(['activity.cryptoMarketCard.title', 'VIRTUAL $', 'Pro Trading · Blockchain', '3']),
    );
    expect(m).not.toContain('activity.cryptoMarketCard.description');
    const s = ciz(<SignalCard onPress={jest.fn()} />);
    expect(metinler(s)).toEqual(expect.arrayContaining(['activity.signalCard.title', '2']));
  });
  it('etiket rolünde sondaki iki nokta düşer', () => {
    expect(etiketSade('Open Positions:')).toBe('Open Positions');
    expect(etiketSade('Açık Pozisyonlar :')).toBe('Açık Pozisyonlar');
  });
});
