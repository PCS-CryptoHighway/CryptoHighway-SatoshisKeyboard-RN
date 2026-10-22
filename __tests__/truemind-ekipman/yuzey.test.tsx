/**
 * Activity TRUE MIND kartı + EQUIPMENT bölümü (Blok 147) — iOS fac13623
 * `TrueMindCard` · `LFAEquipmentSection` · `LFABadgeSection` aynası.
 * Sahte olan YALNIZ veri kancalarının ağ ucu (`useTmeEvi` · `useBadgeStatus` ·
 * `useRozetYuvalari`), gezinme ve cihaz deposu; hesap (`aktivite/trueMind.ts` ·
 * `aktivite/ekipman.ts`) ve dil kapısı gerçek. EN + TR.
 */
import React from 'react';

let mockTme: unknown;
let mockRozet: unknown;
let mockRozetYukleniyor = false;
let mockYuvalar: unknown;
jest.mock('../../src/sk/ekranlar/salon/durum', () => ({
  ...jest.requireActual('../../src/sk/ekranlar/salon/durum'),
  useTmeEvi: () => ({ data: mockTme }),
}));
jest.mock('../../src/hook/LFA/lfa.hook', () => ({
  useBadgeStatus: () => ({ data: mockRozet, isLoading: mockRozetYukleniyor }),
  useRozetYuvalari: () => ({ data: mockYuvalar }),
  useLFAGameItems: () => ({ data: undefined }),
}));
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockGit }),
}));
jest.mock('../../src/sk/kabuk/yol', () => ({
  yolYurut: (yol: string) => {
    mockGit(yol);
    return true;
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import TrueMindKarti from '../../src/screens/ActivityScreen/components/TrueMindKarti';
import EkipmanBolumu from '../../src/screens/ActivityScreen/components/EkipmanBolumu';
import {
  DUSUS_ANAHTARI,
  attackYolu,
  borcRolu,
  dususAniGosterilir,
  floor1,
  oturusPipleri,
  sesCumlesi,
  type TamTme,
} from '../../src/sk/ekranlar/aktivite/trueMind';
import { cerceveKademesi, durumSatiri, pasifEsyaAdi, pasifSatirlari, setEsyaAdi, yuvaAltSatiri } from '../../src/sk/ekranlar/aktivite/ekipman';
import type { TmeEvi } from '../../src/sk/ekranlar/salon/tipler';
import type { BadgeSlotResponse, BadgeStatusResponse } from '../../src/services/lfa/lfa.types';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const dil = async (d: 'en' | 'tr') => {
  await act(async () => {
    await i18next.changeLanguage(d);
  });
};

/** Server `tme.service.ts` `TmeHome` şekli (iOS `TrueMind.swift` aynı alanları çözer). */
const EV = (o: { [K in keyof TmeEvi]?: Partial<NonNullable<TmeEvi[K]>> | TmeEvi[K] } = {}): TamTme =>
  ({
    available: true,
    dayKey: '2026-10-09',
    askLine: 'HOW WILL YOU HOLD THE SECOND SITTING?',
    namingLine: null,
    ctaRoute: 'lfa',
    ctaLabel: 'ATTACK',
    ...o,
    state: { streakDays: 5, willDays: 4, sessionTarget: 3, mindScore: 42, ...(o.state as object) },
    today: { remaining: 18, sittingsReached: 1, ...(o.today as object) },
    league: { name: 'The Wanting', slipping: false, ...(o.league as object) },
    debt: { amount: 3, tier: 'PRESSED', ...(o.debt as object) },
    stand: { run: 2, lifetime: 4, peak: 6, capToday: 3, chainOpen: true, ...(o.stand as object) },
  }) as TamTme;

const yuva = (slot: number, o: Partial<BadgeSlotResponse> = {}): BadgeSlotResponse => ({
  slot,
  gameSlug: slot === 1 ? 'lfa' : slot === 2 ? 'terminal' : 'crypto',
  setComplete: false,
  paragon: 0,
  frameLevel: 0,
  equippedItems: [],
  availablePassives: [],
  selectedPassive: null,
  passives: null,
  passiveLevel: null,
  passiveState: null,
  ...o,
});
const esya = (itemCode: string, name: string) => ({ itemCode, level: 10, name, imageUrl: null });

const ROZET = (o: Partial<BadgeStatusResponse> & { equippedCount?: number } = {}): BadgeStatusResponse =>
  ({
    setComplete: false,
    equippedCount: 2,
    setItems: [
      { itemCode: 'FIRE_MASTER', equipped: true },
      { itemCode: 'APS_MASTER', equipped: true },
      { itemCode: 'OMEGATSU_MASTER', equipped: false },
    ],
    activeBadge: null,
    ...o,
  }) as BadgeStatusResponse;

describe('trueMind.ts — iOS TrueMind hesabı', () => {
  afterEach(() => dil('en'));

  it('floor1 · pip şekli · borç rengi · ATTACK rotası', () => {
    expect(floor1(0)).toBe('1');
    expect(floor1(7)).toBe('7');
    expect(oturusPipleri(1, 3)).toBe('● ○ ○');
    expect(oturusPipleri(5, 3)).toBe('● ● ●');
    expect(oturusPipleri(0, 0)).toBe('');
    expect(borcRolu('THRESHOLD')).toBe('zarar');
    expect(borcRolu('PRESSED')).toBe('amber');
    expect(borcRolu('LIGHT')).toBe('vurgu');
    expect(attackYolu('lfa')).toBe('lfaPlay');
    expect(attackYolu('terminal')).toBe('itemTerminal');
    expect(attackYolu('arena')).toBeNull();
    expect(attackYolu(null)).toBeNull();
  });

  it('ses cümlesi iOS voiceLine ile aynı — EN + TR, kayma · gün açık · borçsuz', async () => {
    expect(sesCumlesi(EV(), '00:00')).toBe('True Mind, The Wanting league. mind score 42. 18 to go today. debt 3. the day closes at 00:00.');
    expect(
      sesCumlesi(EV({ league: { slipping: true }, today: { remaining: 0 }, debt: { amount: 0 } }), '03:00'),
    ).toBe('True Mind, The Wanting league, slipping. mind score 42. the day is open. no debt. the day closes at 03:00.');
    // TR `tme.voice.score` ad taraması istisnası (AD_CAKISMASI): TR tablo değeri yok → EN'e düşer.
    await dil('tr');
    expect(sesCumlesi(EV(), '03:00')).toBe('True Mind, The Wanting ligi. mind score 42. bugün 18 kaldı. borç 3. gün 03:00 saatinde kapanır.');
  });

  it('düşüş anı: mindScore ≤ 1 ve streakDays ≤ 1 ve görülmemiş', () => {
    expect(DUSUS_ANAHTARI).toBe('tme.floorSeen');
    expect(dususAniGosterilir(EV({ state: { mindScore: 1, streakDays: 1 } }), false)).toBe(true);
    expect(dususAniGosterilir(EV({ state: { mindScore: 1, streakDays: 1 } }), true)).toBe(false);
    expect(dususAniGosterilir(EV({ state: { mindScore: 1, streakDays: 1 } }), undefined)).toBe(false);
    expect(dususAniGosterilir(EV({ state: { mindScore: 2, streakDays: 1 } }), false)).toBe(false);
    expect(dususAniGosterilir(EV({ available: false, state: { mindScore: 0, streakDays: 0 } }), false)).toBe(false);
  });
});

describe('ekipman.ts — iOS yuva + rozet hesabı', () => {
  afterEach(() => dil('en'));

  it('yuva alt satırı: sıfır → TO 3 · n/3 · tam set P.n / COMPLETE + çerçeve kademesi', async () => {
    expect(yuvaAltSatiri(undefined)).toEqual({ metin: 'TO 3', tam: false });
    expect(yuvaAltSatiri(yuva(1))).toEqual({ metin: 'TO 3', tam: false });
    expect(yuvaAltSatiri(yuva(1, { equippedItems: [esya('FIRE_MASTER', 'Fire Master'), esya('APS_MASTER', 'APS Master')] }))).toEqual({
      metin: '2/3',
      tam: false,
    });
    expect(yuvaAltSatiri(yuva(1, { setComplete: true, paragon: 1200, frameLevel: 2 }))).toEqual({ metin: 'P.1200', tam: true, kademe: 2, paragon: true });
    expect(yuvaAltSatiri(yuva(3, { setComplete: true, paragon: 0, frameLevel: 0 }))).toEqual({ metin: 'COMPLETE', tam: true, kademe: 0, paragon: false });
    expect([5, 4, 3, 2, 1, 0, 9].map(cerceveKademesi)).toEqual(['efsane', 'ancient', 'altin', 'menekse', 'vurgu', 'gri', 'gri']);
    await dil('tr');
    expect(yuvaAltSatiri(undefined).metin).toBe('HEDEF 3');
    expect(yuvaAltSatiri(yuva(3, { setComplete: true })).metin).toBe('TAMAMLANDI');
  });

  // RN 399 (K30): render yolu adı ayırt etmiyordu (aynı söz set çipinde de var) — sıra ve iki liste burada doğrudan.
  it('aktif rozet adı (iOS pasifEsyaAdi): önce LFA eşyaları, sonra yuva eşyaları; yoksa stat çevirisi ya da kod', () => {
    const lfa = [esya('FIRE_MASTER', 'Fire Master (LFA list)')];
    const yuvaListesi = [esya('FIRE_MASTER', 'Fire Master (slot list)'), esya('APS_MASTER', 'APS Master (slot list)')];
    expect(pasifEsyaAdi('FIRE_MASTER', [lfa, yuvaListesi])).toBe('Fire Master (LFA list)');
    expect(pasifEsyaAdi('APS_MASTER', [lfa, yuvaListesi])).toBe('APS Master (slot list)');
    expect(pasifEsyaAdi('APS_MASTER', [undefined, yuvaListesi])).toBe('APS Master (slot list)');
    expect(pasifEsyaAdi('X_Y', [lfa, yuvaListesi])).toBe('X_Y');
  });
  it('set çipi adı (KARAR 105: sunucu adı ?? kod) · durum satırı · pasif satırları', async () => {
    const kaynaklar = [[esya('FIRE_MASTER', 'Fire Master')], undefined, [esya('ATACK_MASTER', 'Attack Master'), esya('OMEGATSU_MASTER', '')]];
    expect(['FIRE_MASTER', 'ATACK_MASTER', 'OMEGATSU_MASTER', 'X_Y'].map(k => setEsyaAdi(k, kaynaklar))).toEqual([
      'Fire Master',
      'Attack Master',
      'OMEGATSU_MASTER',
      'X_Y',
    ]);
    const aktif = { setId: 's', itemCode: 'OMEGATSU_MASTER', displayName: 'Omegatsu', description: 'd', passives: { omegatsuMultiplier: 1.5, apsBonus: 2, zeta: 3 }, passiveLevel: 10, passiveState: 'ACTIVE' as const };
    expect(durumSatiri(aktif)).toBe('Lv 10 · ACTIVE');
    expect(durumSatiri({ ...aktif, passiveLevel: null })).toBe('ACTIVE');
    expect(durumSatiri({ ...aktif, passiveState: 'DORMANT' })).toBe('ASLEEP');
    expect(pasifSatirlari(aktif)).toEqual([
      { anahtar: 'apsBonus', etiket: 'APS Bonus Limit', deger: '2x' },
      { anahtar: 'omegatsuMultiplier', etiket: 'Omegatsu Multiplier', deger: '1.5x' },
      { anahtar: 'zeta', etiket: 'zeta', deger: '3x' },
    ]);
    expect(pasifSatirlari({ ...aktif, itemCode: 'ULTIMATE_MASTER', passives: { usdMultiplier: 70.5 } })).toEqual([
      { anahtar: 'usdMultiplier', etiket: 'Gold bonus +70.5% · up to 1,000 Gold a day', deger: null },
    ]);
    await dil('tr');
    expect(durumSatiri(aktif)).toBe('Seviye 10 · AKTİF');
    expect(pasifSatirlari({ ...aktif, passives: { usdMultiplier: 70.5, comboDamageBonus: 1.5 } })).toEqual([
      { anahtar: 'comboDamageBonus', etiket: 'Kombo Hasar Bonusu', deger: '1,5x' },
      { anahtar: 'usdMultiplier', etiket: 'Gold bonusu +%70,5 · günde en çok 1.000 Gold', deger: null },
    ]);
  });
});

describe('yüzeyler — render', () => {
  const cizilenler: ReactTestRenderer.ReactTestRenderer[] = [];
  beforeEach(async () => {
    mockGit.mockClear();
    mockTme = EV();
    mockRozet = ROZET();
    mockRozetYukleniyor = false;
    mockYuvalar = [yuva(1, { equippedItems: [esya('FIRE_MASTER', 'Fire Master'), esya('APS_MASTER', 'APS Master')] }), yuva(2), yuva(3, { setComplete: true, paragon: 1200, frameLevel: 3 })];
    await AsyncStorage.setItem(DUSUS_ANAHTARI, 'true');
  });
  afterEach(async () => {
    await act(async () => {
      cizilenler.splice(0).forEach(k => k.unmount());
    });
    await AsyncStorage.removeItem(DUSUS_ANAHTARI);
    await dil('en');
  });
  const ciz = async (el: React.ReactElement) => {
    let k!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      k = ReactTestRenderer.create(el);
    });
    cizilenler.push(k);
    return k;
  };
  const metinler = (k: ReactTestRenderer.ReactTestRenderer) =>
    k.root.findAll(n => typeof n.props.children === 'string' && typeof n.type === 'string').map(n => n.props.children as string);
  const dugum = (k: ReactTestRenderer.ReactTestRenderer, id: string) => k.root.find(n => n.props.testID === id && typeof n.type === 'string');
  const bas = async (k: ReactTestRenderer.ReactTestRenderer, id: string) => {
    await act(async () => {
      k.root.find(n => n.props.testID === id && typeof n.props.onPress === 'function').props.onPress();
    });
  };

  it('TRUE MIND: karanlık ya da okunmamış → sıfır iz', async () => {
    mockTme = undefined;
    expect((await ciz(<TrueMindKarti />)).toJSON()).toBeNull();
    mockTme = EV({ available: false });
    expect((await ciz(<TrueMindKarti />)).toJSON()).toBeNull();
  });

  it('TRUE MIND EN: başlık · lig · kalan · pip · borç · THE STANDING · soru · ATTACK · WILL; tek cümle a11y', async () => {
    mockTme = EV({ namingLine: 'YOU HELD WHAT YOU WANTED.' });
    const k = await ciz(<TrueMindKarti />);
    const m = metinler(k);
    for (const s of ['TRUE MIND', 'THE WANTING', '18', 'TO GO', '● ○ ○', 'DEBT', '3', 'THE STANDING', '● ● ○', 'PROOF 4 · PEAK 6', 'YOU HELD WHAT YOU WANTED.', 'HOW WILL YOU HOLD THE SECOND SITTING?', 'ATTACK', 'WILL', '4', 'The base is 1. It comes from wanting.']) {
      expect(m).toContain(s);
    }
    const ozet = dugum(k, 'truemind-ozet');
    expect(ozet.props.accessible).toBe(true);
    expect(ozet.props.accessibilityLabel).toMatch(/^True Mind, The Wanting league\. mind score 42\. 18 to go today\. debt 3\. the day closes at .+\.$/);
    expect(dugum(k, 'truemind-attack').props.accessibilityRole).toBe('button');
    // Adlandırma sorudan ÖNCE (kart soruyla biter, ödülle değil).
    expect(m.indexOf('YOU HELD WHAT YOU WANTED.')).toBeLessThan(m.indexOf('HOW WILL YOU HOLD THE SECOND SITTING?'));
  });

  it('TRUE MIND sıfırlar: gün açık (0 glifi yok) · borç 0 satır yok · lifetime 0 bölüm yok · WILL taban 1 · CTA yok', async () => {
    mockTme = EV({ today: { remaining: 0 }, debt: { amount: 0 }, stand: { lifetime: 0, run: 0 }, state: { willDays: 0 }, ctaLabel: null });
    const m = metinler(await ciz(<TrueMindKarti />));
    expect(m).toContain('THE DAY IS OPEN');
    expect(m).not.toContain('0');
    expect(m).not.toContain('DEBT');
    expect(m).not.toContain('THE STANDING');
    expect(m).not.toContain('ATTACK');
    expect(m).toContain('1');
  });

  it('TRUE MIND TR: KALDI · GÜN AÇIK · taban satırı', async () => {
    await dil('tr');
    let m = metinler(await ciz(<TrueMindKarti />));
    expect(m).toEqual(expect.arrayContaining(['KALDI', 'Taban 1. İstemekten gelir.']));
    mockTme = EV({ today: { remaining: 0 } });
    m = metinler(await ciz(<TrueMindKarti />));
    expect(m).toContain('GÜN AÇIK');
  });

  it('TRUE MIND düşüş anı bir kez: "1" + başlık + gövde, işaret yazılır', async () => {
    await AsyncStorage.removeItem(DUSUS_ANAHTARI);
    mockTme = EV({ state: { mindScore: 1, streakDays: 1 } });
    const m = metinler(await ciz(<TrueMindKarti />));
    expect(m).toEqual(expect.arrayContaining(['THIS IS NOT NOTHING.', 'It is what wanting is worth. Move, and it grows.']));
    expect(await AsyncStorage.getItem(DUSUS_ANAHTARI)).toBe('true');
  });

  it('ATTACK: lfa → lfaPlay · terminal → itemTerminal · bilinmeyen → hiçbir şey', async () => {
    let k = await ciz(<TrueMindKarti />);
    await bas(k, 'truemind-attack');
    expect(mockGit).toHaveBeenLastCalledWith('lfaPlay');
    mockTme = EV({ ctaRoute: 'terminal' });
    k = await ciz(<TrueMindKarti />);
    await bas(k, 'truemind-attack');
    expect(mockGit).toHaveBeenLastCalledWith('itemTerminal');
    mockGit.mockClear();
    mockTme = EV({ ctaRoute: 'arena' });
    k = await ciz(<TrueMindKarti />);
    await bas(k, 'truemind-attack');
    expect(mockGit).not.toHaveBeenCalled();
  });

  it('EQUIPMENT EN: etiket · üç yuva (LFA · TERMINAL SEALED · PRO) · 2/3 · P.1200 · rozet kartı 2/3 + kilit', async () => {
    const k = await ciz(<EkipmanBolumu />);
    const m = metinler(k);
    for (const s of ['EQUIPMENT', 'LFA', 'TERMINAL', 'PRO', 'SEALED', '2/3', 'TO 3', 'P.1200', 'SET BONUS', 'Fire Master', 'APS Master', 'OMEGATSU_MASTER', 'Three relics, one rite — the set stands incomplete.']) {
      expect(m).toContain(s);
    }
    expect(dugum(k, 'ekipman-yuva-1').props.accessibilityRole).toBe('button');
    expect(dugum(k, 'ekipman-yuva-2').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    await bas(k, 'ekipman-yuva-1');
    expect(mockGit).toHaveBeenLastCalledWith('lfaEquipment');
  });

  it('EQUIPMENT soğuk katlı satır (0 kuşanılı) → lfaEquipment; okunmadı → sıfır iz; yükleniyor → gösterge', async () => {
    mockRozet = ROZET({ equippedCount: 0, setItems: [] });
    let k = await ciz(<EkipmanBolumu />);
    expect(metinler(k)).toEqual(expect.arrayContaining(['SET BONUS', 'Equip 3 to awaken your mastery']));
    await bas(k, 'ekipman-soguk');
    expect(mockGit).toHaveBeenLastCalledWith('lfaEquipment');
    mockRozet = null;
    k = await ciz(<EkipmanBolumu />);
    expect(k.root.findAll(n => n.props.testID === 'ekipman-rozet').length).toBe(0);
    expect(k.root.findAll(n => n.props.testID === 'ekipman-rozet-yukleniyor').length).toBe(0);
    mockRozetYukleniyor = true;
    k = await ciz(<EkipmanBolumu />);
    expect(k.root.findAll(n => n.props.testID === 'ekipman-rozet-yukleniyor' && typeof n.type === 'string').length).toBe(1);
  });

  it('EQUIPMENT tam set + aktif rozet: ad (yuva eşyasından) · durum · pasif satırları · uyku', async () => {
    mockRozet = ROZET({
      setComplete: true,
      equippedCount: 3,
      setItems: [
        { itemCode: 'FIRE_MASTER', equipped: true },
        { itemCode: 'APS_MASTER', equipped: true },
        { itemCode: 'OMEGATSU_MASTER', equipped: true },
      ],
      activeBadge: { setId: 's', itemCode: 'FIRE_MASTER', displayName: 'LFA Badge', description: 'The rite is whole.', passives: { fireStackLimit: 2 }, passiveLevel: 10, passiveState: 'ACTIVE' },
    });
    let m = metinler(await ciz(<EkipmanBolumu />));
    // Durum satırı rol yazısı `rozet` (iOS `.rdlYazi(.rozet)` büyük harf).
    for (const s of ['3/3', 'Fire Master', 'LV 10 · ACTIVE', 'The rite is whole.', 'Fire Stack Limit', '2x']) {
      expect(m).toContain(s);
    }
    mockRozet = ROZET({
      setComplete: true,
      equippedCount: 3,
      activeBadge: { setId: 's', itemCode: 'FIRE_MASTER', displayName: 'LFA Badge', description: '', passives: {}, passiveLevel: null, passiveState: 'DORMANT' },
    });
    await dil('tr');
    m = metinler(await ciz(<EkipmanBolumu />));
    expect(m).toEqual(expect.arrayContaining(['TEÇHİZAT', 'MÜHÜRLÜ', 'SET BONUSU', 'UYUYOR', 'Bu eşya sende yok. Edindiğinde uyanır.']));
  });
  it('EQUIPMENT uyuyan pasif: Server 304 passiveName önce (listede olmasa da katalog adı; KARAR 105)', async () => {
    mockRozet = ROZET({
      setComplete: true,
      equippedCount: 3,
      activeBadge: { setId: 's', itemCode: 'ULTIMATE_MASTER', displayName: 'Ultimate Master Badge', description: '', passives: {}, passiveLevel: null, passiveState: 'DORMANT', passiveName: 'Ultimate Master' },
    });
    await dil('en');
    const m = metinler(await ciz(<EkipmanBolumu />));
    expect(m).toContain('Ultimate Master');
    expect(m).not.toContain('ULTIMATE_MASTER');
  });
});
