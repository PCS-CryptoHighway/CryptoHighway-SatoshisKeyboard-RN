/**
 * Activity KAHRAMAN KARTI (Blok 144) — iOS fac13623 `CharacterHeroCard` aynası.
 * Sahte olan YALNIZ veri kancalarının ağ ucu (profil · cüzdan · envanter sorguları),
 * gezinme ve cihaz deposu; hesap (`kahraman.ts`) ve dil kapısı gerçek. Ölçülen:
 * rütbe (UNSWORN · ASPIRANT · ◆ THE ◆), unvan, ustalık sicili (sınav · epithet ·
 * yolculuk), relic sayacı + a11y (`a11y.relics.*`, S7 kapısı), köprü çoğulu, seri
 * pili (DAY ONE · okunmadı "—"), anıt nişanları, beş dokunuş hedefi; EN + TR.
 */
import React from 'react';

let mockProfil: unknown;
let mockCuzdan: unknown;
let mockKalemler: unknown;
jest.mock('../../src/hook/profile/profile.hook', () => ({
  useProfile: () => ({ data: mockProfil }),
  useWallet: () => ({ data: mockCuzdan }),
}));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({
  useUserItems: () => ({
    data: mockKalemler === undefined ? undefined : { pages: [{ data: mockKalemler }] },
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: jest.fn(),
  }),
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
import KahramanKarti from '../../src/screens/ActivityScreen/components/KahramanKarti';
import {
  ANIT_ONEKI,
  ORIGIN_ANAHTARI,
  kahramanHesapla,
  originDamgasi,
  yeniRekor,
} from '../../src/screens/ActivityScreen/components/KahramanKarti/kahraman';
import { useSeriDurumu } from '../../src/sk/ekranlar/ilerleme/durum';
import { useSecimler } from '../../src/sk/ekranlar/salon/secimler';
import { HAT_KODLARI } from '../../src/sk/ekranlar/salon/kimlik';
import type { Basarim, BasarimKategorisi } from '../../src/sk/ekranlar/ilerleme/basarimlar';
import type { SeriIlerlemesi } from '../../src/sk/ekranlar/ilerleme/tipler';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const ILERLEME = (o: Partial<SeriIlerlemesi> = {}): SeriIlerlemesi =>
  ({
    currentStreak: 4,
    longestStreak: 12,
    totalExecutions: 1530,
    signalLevel: 1,
    signalXp: 0,
    paidTier: 'FREE',
    lastActiveDate: new Date().toISOString(),
    longestChainCount: 3,
    bestPeakAps: 7.9,
    ...o,
  }) as SeriIlerlemesi;

const kalem = (itemCode: string, quantity = 1) => ({ itemCode, quantity, availableQuantity: quantity, imageUrl: `https://cdn/${itemCode}.png` });
const tempest = (n: number) => HAT_KODLARI.tempest.slice(0, n).map(k => kalem(k));

const basarim = (kategori: BasarimKategorisi, acik: boolean, i: number): Basarim => ({
  id: `${kategori}-${i}`,
  baslik: '',
  aciklama: '',
  kategori,
  glif: '',
  esik: 1,
  ilerleme: acik ? 1 : 0,
  acik,
});
/** 22 başarım; `acik` kategoriye göre kaç tanesi açık. */
const basarimlar = (acik: Partial<Record<BasarimKategorisi, number>>): Basarim[] => {
  const l: Basarim[] = [];
  (['combat', 'streak', 'forge', 'wealth', 'collector'] as const).forEach(k => {
    const adet = k === 'combat' ? 6 : 4;
    for (let i = 0; i < adet; i++) l.push(basarim(k, i < (acik[k] ?? 0), i));
  });
  return l;
};

const dil = async (d: 'en' | 'tr') => {
  await act(async () => {
    await i18next.changeLanguage(d);
  });
};

describe('kahramanHesapla — iOS CharacterHeroCard hesabı', () => {
  afterEach(() => dil('en'));

  it('kuşanmamış: UNSWORN · RONIN · yuva yok · sayaç yapısal 0 · davet', () => {
    const h = kahramanHesapla({ yururluk: null, esyalar: [], ilerleme: ILERLEME(), basarimlar: basarimlar({}), origin: null, dil: 'en' });
    expect(h.rutbe).toBe('UNSWORN');
    expect(h.unvan).toBe('RONIN');
    expect(h.kazanildi).toBe(false);
    expect(h.yuvalar).toEqual([]);
    expect(h.sahipSayisi).toBe(0);
    expect(h.altSatir).toEqual({ metin: 'FIVE SLOTS · NONE CLAIMED', kopru: false });
    expect(h.doktrin).toBeUndefined();
    expect(h.ustalik).toBeUndefined();
  });

  it('STORMBORN 3/5: ASPIRANT · köprü çoğulu (iOS stringsdict) EN + TR', async () => {
    const g = { yururluk: 'tempest' as const, esyalar: tempest(3), ilerleme: ILERLEME(), basarimlar: basarimlar({}), origin: null, dil: 'en' as const };
    const h = kahramanHesapla(g);
    expect(h.rutbe).toBe('ASPIRANT');
    expect(h.unvan).toBe('STORMBORN');
    expect(h.sahipSayisi).toBe(3);
    expect(h.yuvalar.map(y => y.sahip)).toEqual([true, true, true, false, false]);
    expect(h.yuvalar[0].imageUrl).toBe(`https://cdn/${HAT_KODLARI.tempest[0]}.png`);
    expect(h.altSatir).toEqual({ metin: '◇  2 RELICS FROM STORMBORN  ◇', kopru: true });
    expect(kahramanHesapla({ ...g, esyalar: tempest(4) }).altSatir.metin).toBe('◇  1 RELIC FROM STORMBORN  ◇');
    expect(h.doktrin).toBe("Don't measure the storm. Be the storm. — The Reader");
    await dil('tr');
    const t = kahramanHesapla(g);
    expect(t.rutbe).toBe('ADAY');
    expect(t.altSatir.metin).toBe('◇  STORMBORN İÇİN 2 RELIC KALDI  ◇');
  });

  it('5/5: ◆ THE ◆ kazanıldı · köprü yok (equip satırı)', () => {
    const h = kahramanHesapla({ yururluk: 'tempest', esyalar: tempest(5), ilerleme: ILERLEME(), basarimlar: basarimlar({}), origin: null, dil: 'en' });
    expect(h.rutbe).toBe('◆ THE ◆');
    expect(h.kazanildi).toBe(true);
    expect(h.altSatir).toEqual({ metin: 'EQUIP TO CHANGE YOUR PATH', kopru: false });
  });

  it('envanter okunmadı: sahip sayısı UYDURULMAZ (undefined) · yuva sahipliği bilinmiyor', () => {
    const h = kahramanHesapla({ yururluk: 'tempest', esyalar: undefined, ilerleme: ILERLEME(), basarimlar: undefined, origin: null, dil: 'en' });
    expect(h.sahipSayisi).toBeUndefined();
    expect(h.yuvalar).toHaveLength(5);
    expect(h.yuvalar.every(y => y.sahip === undefined)).toBe(true);
  });

  it('quantity 0 sahiplik değildir (iOS `quantity > 0`)', () => {
    const h = kahramanHesapla({ yururluk: 'tempest', esyalar: [kalem(HAT_KODLARI.tempest[0], 0)], ilerleme: ILERLEME(), basarimlar: [], origin: null, dil: 'en' });
    expect(h.sahipSayisi).toBe(0);
  });

  it('seri: DurustSeri (kırık → 0) · okunmadı → null', () => {
    expect(kahramanHesapla({ yururluk: null, esyalar: [], ilerleme: ILERLEME({ currentStreak: 4 }), basarimlar: [], origin: null, dil: 'en' }).seri).toBe(4);
    const eski = new Date(Date.now() - 4 * 86_400_000).toISOString();
    expect(kahramanHesapla({ yururluk: null, esyalar: [], ilerleme: ILERLEME({ currentStreak: 9, lastActiveDate: eski }), basarimlar: [], origin: null, dil: 'en' }).seri).toBe(0);
    expect(kahramanHesapla({ yururluk: null, esyalar: [], ilerleme: undefined, basarimlar: [], origin: null, dil: 'en' }).seri).toBeNull();
  });

  it('ustalık sicili: 0 açık → yok · 1 → sınav · baskın ≥ 2 → epithet · origin kaydıysa yolculuk', async () => {
    const g = { yururluk: null, esyalar: [], ilerleme: ILERLEME(), origin: null as string | null, dil: 'en' as const };
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({}) }).ustalik).toBeUndefined();
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ forge: 1 }) }).ustalik).toBe('1 OF 22 TRIALS PASSED');
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ combat: 2, streak: 1 }) }).ustalik).toBe('MASTER OF THE CHAIN');
    // eşitlikte sabit öncelik combat > streak > forge > wealth > collector
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ streak: 2, forge: 2 }) }).ustalik).toBe('KEEPER OF THE FLAME');
    expect(kahramanHesapla({ ...g, origin: 'streak', basarimlar: basarimlar({ combat: 3 }) }).ustalik).toBe('ROSE AS THE FLAME · NOW THE CHAIN');
    expect(kahramanHesapla({ ...g, origin: 'combat', basarimlar: basarimlar({ combat: 3 }) }).ustalik).toBe('MASTER OF THE CHAIN');
    expect(kahramanHesapla({ ...g, basarimlar: undefined }).ustalik).toBeUndefined();
    await dil('tr');
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ forge: 1 }) }).ustalik).toBe('1 / 22 SINAV GEÇİLDİ');
    expect(kahramanHesapla({ ...g, origin: 'streak', basarimlar: basarimlar({ combat: 3 }) }).ustalik).toBe('ALEV OLARAK YÜKSELDİ · ŞİMDİ ZİNCİR');
    // Blok 369 (onay 66 §D-1 · KARAR-NOTU-369): unvan ailesi TR tek dil, tek biçim — «KEEPER · …» yarım çevirisi 0
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ streak: 2, forge: 2 }) }).ustalik).toBe('ALEVİN KORUYUCUSU');
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ collector: 2 }) }).ustalik).toBe('RELIC KORUYUCUSU');
    expect(kahramanHesapla({ ...g, basarimlar: basarimlar({ combat: 2 }) }).ustalik).toBe('ZİNCİRİN USTASI');
  });

  it('origin damgası: boşken ve baskın ≥ 2 iken tek sefer (iOS stampOriginStrandIfNeeded)', () => {
    expect(ORIGIN_ANAHTARI).toBe('mastery.originStrand.v1');
    expect(originDamgasi(null, basarimlar({ combat: 2 }))).toBe('combat');
    expect(originDamgasi('', basarimlar({ wealth: 3 }))).toBe('wealth');
    expect(originDamgasi('streak', basarimlar({ combat: 5 }))).toBeNull();
    expect(originDamgasi(null, basarimlar({ combat: 1 }))).toBeNull();
    expect(originDamgasi(null, undefined)).toBeNull();
  });

  it('anıt: yalnız > 0 nişan, iOS sırası; APS aşağı yuvarlanır; PLAYS kısa sayı; combo yalnız cihaz rekoru varsa', async () => {
    const g = { yururluk: null, esyalar: [], basarimlar: [], origin: null, dil: 'en' as const };
    const n = kahramanHesapla({ ...g, ilerleme: ILERLEME() }).nisanlar;
    expect(n.map(x => [x.anahtar, x.deger, x.etiket])).toEqual([
      ['watch', '12', 'DAY WATCH'],
      ['chains', '3', 'CHAINS'],
      ['aps', '7', 'PEAK APS'],
      ['plays', '1.5K', 'PLAYS'],
    ]);
    expect(n.find(x => x.anahtar === 'aps')?.ham).toBe(7);
    const bos = kahramanHesapla({ ...g, ilerleme: ILERLEME({ longestStreak: 0, longestChainCount: 0, bestPeakAps: 0, totalExecutions: 0 }) }).nisanlar;
    expect(bos).toEqual([]);
    expect(kahramanHesapla({ ...g, ilerleme: undefined }).nisanlar).toEqual([]);
    const kombo = kahramanHesapla({ ...g, ilerleme: ILERLEME(), zirveKombo: 2400 }).nisanlar;
    expect(kombo.map(x => x.anahtar)).toEqual(['watch', 'chains', 'combo', 'aps', 'plays']);
    await dil('tr');
    expect(kahramanHesapla({ ...g, ilerleme: ILERLEME(), dil: 'tr' }).nisanlar.map(x => x.etiket)).toEqual(['GÜN NÖBETİ', 'ZİNCİR', 'ZİRVE APS', 'OYUN']);
  });

  it('yeni rekor: ilk ziyaret yalnız tohumlar · yükselen İLK nişan yanar', () => {
    expect(ANIT_ONEKI).toBe('chronicle.hw.');
    const n = kahramanHesapla({ yururluk: null, esyalar: [], ilerleme: ILERLEME(), basarimlar: [], origin: null, dil: 'en' }).nisanlar;
    expect(yeniRekor(n, {})).toBeNull();
    expect(yeniRekor(n, { watch: 12, chains: 3, aps: 7, plays: 1530 })).toBeNull();
    expect(yeniRekor(n, { watch: 12, chains: 2, aps: 5, plays: 1530 })).toBe('chains');
  });
});

describe('<KahramanKarti /> — yüzey', () => {
  beforeEach(async () => {
    mockGit.mockClear();
    await AsyncStorage.clear();
    mockProfil = { username: 'satoshi', avatarUrl: '' };
    mockCuzdan = { usdBalance: 4397828063012 };
    mockKalemler = tempest(3);
    useSeriDurumu.setState({ ilerleme: ILERLEME(), oku: jest.fn() as never });
    useSecimler.setState({ yuklendi: true, yururluk: 'tempest', yukle: jest.fn() as never });
  });
  // Çizilen her kart test sonunda sökülür: giriş/nefes animasyonları ortam kapandıktan
  // sonra koşmasın (aynı jest işçisindeki sonraki dosyayı düşürüyordu).
  const cizilenler: ReactTestRenderer.ReactTestRenderer[] = [];
  afterEach(async () => {
    await act(async () => {
      cizilenler.splice(0).forEach(k => k.unmount());
    });
    await dil('en');
  });

  const ciz = async () => {
    let k!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      k = ReactTestRenderer.create(<KahramanKarti />);
    });
    cizilenler.push(k);
    return k;
  };
  const metinler = (k: ReactTestRenderer.ReactTestRenderer) =>
    k.root.findAll(n => typeof n.props.children === 'string' && typeof n.type === 'string').map(n => n.props.children as string);
  const etiket = (k: ReactTestRenderer.ReactTestRenderer, id: string) =>
    k.root.find(n => n.props.testID === id && typeof n.type === 'string').props.accessibilityLabel;

  it('STORMBORN 3/5: rütbe · unvan · @ad · seri · tam bakiye · anıt · loadout · köprü · doktrin', async () => {
    const k = await ciz();
    const m = metinler(k);
    for (const s of ['ASPIRANT', 'STORMBORN', '@satoshi', '4', 'DAYS', '$43,978,280,630.12', 'THE CHRONICLE', 'DAY WATCH', 'YOUR LOADOUT', '3/5', '◇  2 RELICS FROM STORMBORN  ◇']) {
      expect(m).toContain(s);
    }
    expect(m).toContain("Don't measure the storm. Be the storm. — The Reader");
    expect(etiket(k, 'kahraman-relic-sayaci')).toBe('3 of 5 relics owned');
    expect(etiket(k, 'kahraman-seri')).toBe('4 day streak');
  });

  it('TR: relic sayacı S7 kapısından · seri sesi · köprü', async () => {
    await dil('tr');
    const k = await ciz();
    expect(etiket(k, 'kahraman-relic-sayaci')).toBe('5 relic içinden 3 elde'); // iOS 143 A7: ekli kesir yok, EN'de olmayan "hedef" yok; onay 70 L3: relic eksiz (KARAR 57 d)
    expect(metinler(k)).toContain('◇  STORMBORN İÇİN 2 RELIC KALDI  ◇');
    expect(metinler(k)).toContain('TEÇHİZATIN');
  });

  it('yeni oyuncu: DAY / ONE pili · relic sayacı NOT YET + "No relics yet" · RONIN · davet', async () => {
    useSeriDurumu.setState({ ilerleme: ILERLEME({ currentStreak: 0, longestStreak: 0, longestChainCount: 0, bestPeakAps: 0, totalExecutions: 0 }) });
    useSecimler.setState({ yururluk: null });
    mockKalemler = [];
    const k = await ciz();
    const m = metinler(k);
    expect(m).toEqual(expect.arrayContaining(['UNSWORN', 'RONIN', 'DAY', 'ONE', 'NOT YET', 'FIVE SLOTS · NONE CLAIMED']));
    expect(m).toContain('Earn a doctrine — become the Still Hand, the Stormborn, or the Unbroken.');
    expect(m).not.toContain('THE CHRONICLE');
    expect(etiket(k, 'kahraman-relic-sayaci')).toBe('No relics yet, not started');
    expect(etiket(k, 'kahraman-seri')).toBe('No day streak yet, day one');
    await dil('tr');
    const t = await ciz();
    expect(etiket(t, 'kahraman-relic-sayaci')).toBe('Henüz relic yok, başlamadı');
    expect(metinler(t)).toEqual(expect.arrayContaining(['İLK', 'GÜN', 'HENÜZ DEĞİL', 'DOKTRİNSİZ']));
  });

  it('okunmadı: seri "—" + ses CONNECTING… · bakiye "—" · relic sayacı "—" (0 uydurulmaz)', async () => {
    useSeriDurumu.setState({ ilerleme: undefined });
    mockCuzdan = undefined;
    mockKalemler = undefined;
    const k = await ciz();
    expect(etiket(k, 'kahraman-seri')).toBe('CONNECTING…');
    expect(etiket(k, 'kahraman-relic-sayaci')).toBe('CONNECTING…');
    const m = metinler(k);
    expect(m.filter(s => s === '—').length).toBeGreaterThanOrEqual(3);
    expect(m).not.toContain('NOT YET');
    expect(m).not.toContain('0');
  });

  it('beş dokunuş = iOS SKYol eşlemesi (profile · streakHub · wallet · userStats · lfaEquipment)', async () => {
    const k = await ciz();
    for (const id of ['kahraman-avatar', 'kahraman-seri-dugme', 'kahraman-bakiye', 'kahraman-anit', 'kahraman-loadout']) {
      await act(async () => {
        k.root.find(n => n.props.testID === id && typeof n.props.onPress === 'function').props.onPress();
      });
    }
    expect(mockGit.mock.calls.map(c => c[0])).toEqual(['profile', 'streakHub', 'wallet', 'userStats', 'lfaEquipment']);
  });

  it('origin damgası cihaza iOS adıyla yazılır; anıt tabanı tohumlanır', async () => {
    mockKalemler = tempest(3);
    useSeriDurumu.setState({ ilerleme: ILERLEME() });
    await ciz();
    expect(await AsyncStorage.getItem(`${ANIT_ONEKI}watch`)).toBe('12');
    expect(await AsyncStorage.getItem(`${ANIT_ONEKI}plays`)).toBe('1530');
  });
});
