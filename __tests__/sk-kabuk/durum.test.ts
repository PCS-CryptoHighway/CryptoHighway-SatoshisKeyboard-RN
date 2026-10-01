/**
 * A-10 · kabuk durumu: kalıcılık anahtarları iOS'unkiler; kendi tuşunun
 * kademeleri (iOS nöbet Y3/Y4: fren 0,5 sn · çift dokunuş 0,4 sn · Pro coin
 * döngüsü BTC→ETH→SOL); kaydırma kararları saf.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CIFT_DOKUNUS_PENCERESI_MS, PIL_ANAHTARI, TEKRAR_BASIS_FRENI_MS, ciftDokunus, frenGecer, tusKademesi, useSkDurum,
} from '../../src/sk/kabuk/durum';
import { kuculmeKarari, ustKaymaKirp } from '../../src/sk/kabuk/kaydirma';

beforeEach(async () => {
  await AsyncStorage.clear();
  useSkDurum.setState({
    mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {},
    dunya: 'terminal', tekrarBasis: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 },
    tepeye: { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 }, cekmeceAcik: false,
    sonDunyaDegisimi: undefined, sonTekrarBasis: {},
  });
});

test('kalıcılık anahtarları iOS `SKKabukDurumu` ile aynı', () => {
  expect(PIL_ANAHTARI).toEqual({
    terminal: 'sk_pil_terminal', train: 'sk_pil_train', keyboard: 'sk_pil_keyboard', signal: 'sk_pil_signal', pro: 'sk_pil_pro',
  });
});

test('pilSec: geçerli değer yazılır ve kalır; geçersiz yok sayılır; yükle geri okur', async () => {
  const s = useSkDurum.getState();
  s.pilSec('train', 'dojo');
  s.pilSec('terminal', 'ranked');
  s.pilSec('keyboard', 'olmayan');
  expect(useSkDurum.getState().pilDegeri('train')).toBe('dojo');
  expect(useSkDurum.getState().mod).toBe('ranked');
  expect(useSkDurum.getState().pilDegeri('keyboard')).toBe('workshop');
  expect(await AsyncStorage.getItem('sk_pil_train')).toBe('dojo');
  useSkDurum.setState({ mod: 'fun', altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' } });
  await useSkDurum.getState().yukle();
  expect(useSkDurum.getState().mod).toBe('ranked');
  expect(useSkDurum.getState().pilDegeri('train')).toBe('dojo');
});

test('kendi tuşu: kaydırılmışsa yalnız tepeye; tepedeyse yenile; fren 0,5 sn', () => {
  const s = useSkDurum.getState();
  expect(s.kendiTusu('signal', false, 1000)).toBe('tepeye');
  expect(useSkDurum.getState().tepeye.signal).toBe(1);
  expect(useSkDurum.getState().tekrarBasis.signal).toBe(0);
  expect(s.kendiTusu('signal', true, 2000)).toBe('yenile');
  expect(useSkDurum.getState().tekrarBasis.signal).toBe(1);
  expect(s.kendiTusu('signal', true, 2000 + TEKRAR_BASIS_FRENI_MS - 1)).toBe('fren');
  expect(useSkDurum.getState().tekrarBasis.signal).toBe(1);
  expect(s.kendiTusu('signal', true, 2000 + TEKRAR_BASIS_FRENI_MS)).toBe('yenile');
  expect(useSkDurum.getState().tekrarBasis.signal).toBe(2);
});

test('Pro: kendi tuşu coin döngüsü BTC→ETH→SOL→BTC (frenlenmez)', () => {
  const s = useSkDurum.getState();
  expect(s.kendiTusu('pro', true, 100)).toBe('coin');
  expect(useSkDurum.getState().proCoin).toBe('ETH');
  expect(s.kendiTusu('pro', true, 150)).toBe('coin');
  expect(useSkDurum.getState().proCoin).toBe('SOL');
  expect(s.kendiTusu('pro', true, 200)).toBe('coin');
  expect(useSkDurum.getState().proCoin).toBe('BTC');
});

test('Pro piyasa pili: pil coinin piyasasını seçer (kayıt yok); coin dönünce piyasa coine döner', async () => {
  const s = useSkDurum.getState();
  s.pilSec('pro', 'PAXG'); // BTC'deyken PAXG BTC'nin pilinde değil → yok sayılır
  expect(useSkDurum.getState().pilDegeri('pro')).toBe('BTC');
  s.coinDondur();
  expect(useSkDurum.getState().proCoin).toBe('ETH');
  expect(useSkDurum.getState().pilDegeri('pro')).toBe('ETH');
  expect(await AsyncStorage.getItem('sk_pil_pro')).toBe('ETH');
  useSkDurum.getState().pilSec('pro', 'PAXG');
  expect(useSkDurum.getState().pilDegeri('pro')).toBe('PAXG');
  expect(useSkDurum.getState().proCoin).toBe('ETH'); // coin değişmez
  expect(await AsyncStorage.getItem('sk_pil_pro')).toBe('ETH'); // piyasa oturum tercihi
  useSkDurum.getState().coinDondur();
  expect([useSkDurum.getState().proCoin, useSkDurum.getState().pilDegeri('pro')]).toEqual(['SOL', 'SOL']);
  useSkDurum.getState().pilSec('pro', 'KEY');
  expect(useSkDurum.getState().pilDegeri('pro')).toBe('KEY');
});

test('rayCipi: çip dünya içinde açılır; pil değişince düşer (rayın köküne dön)', () => {
  const s = useSkDurum.getState();
  s.cipSec('terminal', 'ARCADE');
  expect(useSkDurum.getState().rayCipi.terminal).toBe('ARCADE');
  s.pilSec('terminal', 'ranked');
  expect(useSkDurum.getState().rayCipi.terminal).toBeUndefined();
  s.cipSec('keyboard', 'COUNCIL');
  s.cipSec('keyboard', undefined);
  expect(useSkDurum.getState().rayCipi.keyboard).toBeUndefined();
});

test('çift dokunuş: dünya değişiminden 0,4 sn içinde kendi tuşu = yalnız tepeye', () => {
  const s = useSkDurum.getState();
  const t = 5000;
  jest.spyOn(Date, 'now').mockReturnValue(t);
  s.dunyaSec('pro');
  expect(s.kendiTusu('pro', true, t + CIFT_DOKUNUS_PENCERESI_MS - 1)).toBe('tepeye');
  expect(useSkDurum.getState().proCoin).toBe('BTC');
  expect(s.kendiTusu('pro', true, t + CIFT_DOKUNUS_PENCERESI_MS)).toBe('coin');
  (Date.now as jest.Mock).mockRestore();
});

test('saf kararlar: fren · çift dokunuş · kademe · küçülme · kırpma', () => {
  expect(frenGecer(1000, undefined)).toBe(true);
  expect(frenGecer(1499, 1000)).toBe(false);
  expect(frenGecer(1500, 1000)).toBe(true);
  expect(ciftDokunus(1000, undefined)).toBe(false);
  expect(ciftDokunus(1399, 1000)).toBe(true);
  expect(ciftDokunus(1400, 1000)).toBe(false);
  expect(tusKademesi(24)).toBe('ikinciKademe');
  expect(tusKademesi(25)).toBe('tepeye');
  // parmak ekranda değilse değer değişmez; 8 pt aşağı → küçük; 8 pt yukarı → tam; tepede → tam
  expect(kuculmeKarari(0, 50, false, 0)).toBe(0);
  expect(kuculmeKarari(0, 9, true, 0)).toBe(1);
  expect(kuculmeKarari(100, 91, true, 1)).toBe(0);
  expect(kuculmeKarari(100, 104, true, 1)).toBe(1);
  expect(kuculmeKarari(4, 0, true, 1)).toBe(0);
  expect(ustKaymaKirp(-10)).toBe(0);
  expect(ustKaymaKirp(100)).toBe(100);
  expect(ustKaymaKirp(999)).toBe(240);
});

test('çekmece: yalnız cekmeceAc/cekmeceKapat yazar', () => {
  useSkDurum.getState().cekmeceAc();
  expect(useSkDurum.getState().cekmeceAcik).toBe(true);
  useSkDurum.getState().cekmeceKapat();
  expect(useSkDurum.getState().cekmeceAcik).toBe(false);
});
