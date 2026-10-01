/**
 * A-17 · THE DAY LEDGER (`dayLedger`) — iOS `DayLedgerReading` + `DayLedgerKaynak`
 * + `DayLedgerView` + `WhatRemainsSerit`in Android eşi.
 * Ölçülen: çekirdek kuralları (iOS probe'unun eşi), dört tel sözleşmesi, girdinin
 * kurulumu (bayrak sunucudan), ekranın hâlleri (veri · boş · hata · okunuyor),
 * tek açık açıklama, dolan kotanın kendi cümlesi, WHAT REMAINS toplama akışı ve
 * hiçbir hâlde ham anahtar basılmaması.
 */
import React from 'react';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
const mockDil = { kod: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.kod;
  },
  t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k,
}));
const mockGeri = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: mockGeri, navigate: jest.fn() }),
}));
const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock('../../src/services/apiClient', () => ({
  apiClient: { get: (...a: unknown[]) => mockGet(...a), post: (...a: unknown[]) => mockPost(...a) },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { dt, dtf, dtVarMi } from '../../src/sk/ekranlar/defterler/ortak/metin';
import {
  BOS_DURUM_ANAHTARI,
  GUN_KAPANIS_ANAHTARI,
  HXP_METRIGI,
  KALICI_SAYACLAR,
  RITIMLER,
  SATILIK_OGE_SAYISI,
  SATIRLAR,
  SUREKLI_EFEKT_SAYISI,
  TAKVIM_SUCLAMASI,
  VARIS_TAVANI_SN,
  a11yAnahtari,
  afordansGecerliMi,
  basamakHali,
  bosGirdi,
  cizilecekler,
  donerMi,
  doluMu,
  doluSayilari,
  duzOkuma,
  girdiKur,
  gunKapanisSayaclari,
  hxpTesellisiGerekliMi,
  kotaCumlesiGerekliMi,
  kotaOkumasi,
  ledgerBosMu,
  ritimBaslikAnahtari,
  ritimCizilecekleri,
  ritimSaatAnahtari,
  satirDurumu,
  sayiMetni,
  sayiRengiRolu,
  takvimEtiketAnahtari,
  tavan,
  tavanDegisirMi,
  varisGecikmesi,
  varisKademesi,
  type GunDefteriGirdi,
  type LedgerDurum,
  type TakvimGunu,
} from '../../src/sk/ekranlar/defterler/gunDefteri/gunDefteri.cekirdek';
import {
  SEZON_BAYAT_PENCERESI_MS,
  gunDefteriSifirla,
  ilerlemeTelMi,
  kotaMi,
  ledgerTelMi,
  sezonOkuIfStale,
  sezonTelMi,
  toplamaSonucuMu,
  useLedgerDeposu,
  useSezonDeposu,
  useToplamaDeposu,
  zincirTelMi,
} from '../../src/sk/ekranlar/defterler/gunDefteri/gunDefteri.servis';
import { WHAT_REMAINS_EN_YEDEK, wrt } from '../../src/sk/ekranlar/defterler/gunDefteri/whatRemains.metin';
import { GunDefteriEkrani, a11yCumlesi } from '../../src/sk/ekranlar/defterler/gunDefteri/GunDefteriEkrani';
import { HAREKET, useTema } from '../../src/sk/tema';
import tr from '../../src/sk/ekranlar/defterler/dil/tr.json';
import en from '../../src/sk/ekranlar/defterler/dil/en.json';

afterEach(() => {
  mockDil.kod = 'en';
});

// ── Çekirdek: satır tablosu ──────────────────────────────────────────────

describe('satır tablosu (içerik paketinin aynası)', () => {
  it('on iki satır, GÜN → HAFTA → SEZON → KALICI sırasıyla; her ad tabloda', () => {
    expect(SATIRLAR.map(s => s.kimlik)).toEqual([
      'gun.zincir',
      'gun.hxp.giris',
      'gun.hxp.omegatsu',
      'gun.hxp.dusus',
      'gun.hxp.takas',
      'gun.hxp.arena',
      'hafta.siralama',
      'sezon.serit',
      'kalici.enUzunSeri',
      'kalici.enUzunZincir',
      'kalici.enYuksekAps',
      'kalici.muhurler',
    ]);
    const sira = SATIRLAR.map(s => RITIMLER.indexOf(s.ritim));
    expect([...sira].sort((a, b) => a - b)).toEqual(sira);
    for (const s of SATIRLAR) expect(dtVarMi(s.adAnahtari)).toBe(true);
    expect(SATIRLAR.filter(s => s.kotaVar).map(s => s.kimlik)).toEqual(SATIRLAR.filter(s => s.ritim === 'GUN').map(s => s.kimlik));
  });
  it('bayraklar: HXP ve sezon SEASON_ENABLED; arena ek olarak FIGHTARENA_ENABLED; gerisi bayraksız', () => {
    const b = Object.fromEntries(SATIRLAR.map(s => [s.kimlik, s.bayraklar]));
    expect(b['gun.zincir']).toEqual([]);
    expect(b['gun.hxp.omegatsu']).toEqual(['SEASON_ENABLED']);
    expect(b['gun.hxp.arena']).toEqual(['SEASON_ENABLED', 'FIGHTARENA_ENABLED']);
    expect(b['sezon.serit']).toEqual(['SEASON_ENABLED']);
    expect(b['kalici.muhurler']).toEqual([]);
    expect(HXP_METRIGI['gun.hxp.takas']).toBe('TRADE_COMPLETE');
  });
  it('ritimler: yalnız KALICI dönmez; başlık ve saat anahtarları tabloda', () => {
    expect(RITIMLER.filter(r => !donerMi(r))).toEqual(['KALICI']);
    for (const r of RITIMLER) {
      expect(dtVarMi(ritimBaslikAnahtari(r))).toBe(true);
      expect(dtVarMi(ritimSaatAnahtari(r))).toBe(true);
    }
  });
});

// ── Çekirdek: okuma ──────────────────────────────────────────────────────

describe('sayının okunuşu (iOS DayLedgerReading)', () => {
  it('kota: yok → yok · sıfır tavan → yok · kırpma 0…tavan', () => {
    expect(kotaOkumasi(null)).toEqual({ tur: 'yok' });
    expect(kotaOkumasi({ metric: 'X', dailyCap: 0, used: 0, remaining: 0 })).toEqual({ tur: 'yok' });
    expect(kotaOkumasi({ metric: 'X', dailyCap: -3, used: 1, remaining: 0 })).toEqual({ tur: 'yok' });
    expect(kotaOkumasi({ metric: 'X', dailyCap: 50, used: 52, remaining: 0 })).toEqual({ tur: 'kotali', kullanilan: 50, tavan: 50 });
    expect(kotaOkumasi({ metric: 'X', dailyCap: 50, used: -2, remaining: 52 })).toEqual({ tur: 'kotali', kullanilan: 0, tavan: 50 });
  });
  it('düz: null/negatif/kesir → yok; 0 bir sayıdır', () => {
    expect(duzOkuma(null)).toEqual({ tur: 'yok' });
    expect(duzOkuma(undefined)).toEqual({ tur: 'yok' });
    expect(duzOkuma(-1)).toEqual({ tur: 'yok' });
    expect(duzOkuma(1.5)).toEqual({ tur: 'yok' });
    expect(duzOkuma(0)).toEqual({ tur: 'duz', deger: 0 });
  });
  it('satır durumu: önce bayrak, sonra sayı', () => {
    const arena = SATIRLAR.find(s => s.kimlik === 'gun.hxp.arena')!;
    const o = { tur: 'kotali', kullanilan: 1, tavan: 10 } as const;
    expect(satirDurumu(arena, new Set(['SEASON_ENABLED']), o)).toEqual({ gizle: 'bayrakKapali' });
    expect(satirDurumu(arena, new Set(['SEASON_ENABLED']), { tur: 'yok' })).toEqual({ gizle: 'bayrakKapali' });
    expect(satirDurumu(arena, new Set(['SEASON_ENABLED', 'FIGHTARENA_ENABLED']), { tur: 'yok' })).toEqual({ gizle: 'sunucuSusuyor' });
    expect(satirDurumu(arena, new Set(['SEASON_ENABLED', 'FIGHTARENA_ENABLED']), o)).toEqual({ ciz: o });
  });
  it('sayı metni ve a11y anahtarı', () => {
    expect(sayiMetni({ tur: 'yok' })).toBeNull();
    expect(sayiMetni({ tur: 'kotali', kullanilan: 3, tavan: 50 })).toBe('3/50');
    expect(sayiMetni({ tur: 'duz', deger: 12345 })).toBe('12345');
    expect(a11yAnahtari({ tur: 'yok' })).toBeNull();
    expect(a11yAnahtari({ tur: 'kotali', kullanilan: 0, tavan: 5 })).toBe('dayLedger.a11y.none');
    expect(a11yAnahtari({ tur: 'kotali', kullanilan: 2, tavan: 5 })).toBe('dayLedger.a11y.quota');
    expect(a11yAnahtari({ tur: 'kotali', kullanilan: 5, tavan: 5 })).toBe('dayLedger.a11y.quotaFull');
    expect(a11yAnahtari({ tur: 'duz', deger: 0 })).toBe('dayLedger.a11y.none');
    expect(a11yAnahtari({ tur: 'duz', deger: 7 })).toBe('dayLedger.a11y.plain');
  });
  it('a11y cümlesi: dolu kota ayrı cümle; değer dizeyle', () => {
    expect(a11yCumlesi('Chain today', { tur: 'kotali', kullanilan: 5, tavan: 5 })).toBe(
      dtf('dayLedger.a11y.quotaFull', 'Chain today', 5),
    );
    expect(a11yCumlesi('Chain today', { tur: 'kotali', kullanilan: 5, tavan: 5 })).toContain('Your runs still count');
    expect(a11yCumlesi('X', { tur: 'kotali', kullanilan: 2, tavan: 5 })).toBe('X: 2 of 5 used today.');
    expect(a11yCumlesi('X', { tur: 'duz', deger: 9 })).toBe('X: 9. No cap on this one.');
    expect(a11yCumlesi('X', { tur: 'duz', deger: 0 })).toBe(dtf('dayLedger.a11y.none', 'X'));
    expect(a11yCumlesi('X', { tur: 'yok' })).toBe('X');
  });
  it('kota cümlesi · HXP tesellisi kapsamı · dolu sayıları', () => {
    const dolu = { tur: 'kotali', kullanilan: 1, tavan: 1 } as const;
    const bos = { tur: 'kotali', kullanilan: 0, tavan: 1 } as const;
    expect(kotaCumlesiGerekliMi([bos, { tur: 'duz', deger: 99 }])).toBe(false);
    expect(kotaCumlesiGerekliMi([bos, dolu])).toBe(true);
    // `gun.zincir` bir HXP kotası değildir: teselli yalnız HXP satırında.
    expect(hxpTesellisiGerekliMi(['gun.zincir'])).toBe(false);
    expect(hxpTesellisiGerekliMi(['gun.zincir', 'gun.hxp.giris'])).toBe(true);
    expect(doluSayilari(dolu)).toEqual({ kullanilan: 1, tavan: 1 });
    expect(doluSayilari(bos)).toBeNull();
    expect(doluSayilari({ tur: 'duz', deger: 3 })).toBeNull();
    expect(doluMu({ tur: 'duz', deger: 3 })).toBe(false);
  });
  it('×2 tavanı oynatmaz · takvim suçlamaz · satılık öge yok · sürekli efekt yok', () => {
    expect(tavanDegisirMi(true)).toBe(false);
    expect(tavan(50, true)).toBe(50);
    const etiketler: [TakvimGunu, string | null][] = [
      ['yazildi', 'dayLedger.calendar.written'],
      ['bugun', 'dayLedger.calendar.today'],
      ['kacirildi', 'dayLedger.calendar.missedTag'],
      ['gelecek', null],
    ];
    for (const [g, k] of etiketler) {
      expect(takvimEtiketAnahtari(g)).toBe(k);
      if (k) expect(dtVarMi(k)).toBe(true);
    }
    expect(TAKVIM_SUCLAMASI).toBe(false);
    expect(SATILIK_OGE_SAYISI).toBe(0);
    expect(SUREKLI_EFEKT_SAYISI).toBe(0);
    expect(gunKapanisSayaclari()).toEqual(KALICI_SAYACLAR);
    expect(dtVarMi(GUN_KAPANIS_ANAHTARI)).toBe(true);
    expect(dtVarMi(BOS_DURUM_ANAHTARI)).toBe(true);
  });
  it('afordans beyaz listesi: bilinmeyen ad da reddedilir', () => {
    expect(afordansGecerliMi('SATIR_ACIKLAMASI')).toBe(true);
    expect(afordansGecerliMi('KOTA_YENILE')).toBe(false);
    expect(afordansGecerliMi('STREAK_FREEZE')).toBe(false);
    expect(afordansGecerliMi('YENI_SATIS')).toBe(false);
  });
  it('varış: kademe tavanı 6, gecikme ≤ 0,21 sn, azaltılmış harekette 0; ortak Varis aynı formül', () => {
    expect(varisKademesi(-2, false)).toBe(0);
    expect(varisKademesi(3, false)).toBe(3);
    expect(varisKademesi(40, false)).toBe(6);
    expect(varisKademesi(4, true)).toBe(0);
    expect(varisGecikmesi(40, false)).toBeCloseTo(VARIS_TAVANI_SN, 10);
    expect(varisGecikmesi(4, true)).toBe(0);
    // `ortak/DefterKabugu.Varis`: min(sira, staggerCap) × stagger (ms).
    for (const i of [0, 1, 5, 6, 9]) {
      expect(Math.round(varisGecikmesi(i, false) * 1000)).toBe(Math.min(i, HAREKET.staggerCap) * HAREKET.stagger);
    }
  });
});

// ── Çekirdek: girdi ve çizilecekler ──────────────────────────────────────

const KOTALAR = [
  { metric: 'LOGIN', xp: 100, dailyCap: 1, used: 1, remaining: 0 },
  { metric: 'OMEGATSU_COMPLETE', xp: 20, dailyCap: 50, used: 0, remaining: 50 },
  { metric: 'LFA_DROP', xp: 30, dailyCap: 30, used: 7, remaining: 23 },
  { metric: 'TRADE_COMPLETE', xp: 40, dailyCap: 25, used: 3, remaining: 22 },
  { metric: 'FIGHTARENA_BOUT', xp: 25, dailyCap: 10, used: 2, remaining: 8 },
];
const SEZON = { available: true, progress: { xp: 900, tier: 4, premium: false, xpIntoTier: 0, xpForNextTier: 250 }, dailyQuota: KOTALAR };
const ZINCIR = { date: '2026-10-01', currentChain: 2, targetChain: 3, hasMet: false, claimed: false, rewardP1x: 10 };
const ILERLEME = { currentStreak: 2, longestStreak: 9, longestChainCount: 14, bestPeakAps: 11.97, totalExecutions: 40 };

describe('girdinin kurulumu (iOS DayLedgerView.girdi)', () => {
  it('SEASON_ENABLED yalnız sunucu available derse; arena bu yüzeyde iOS gibi kapalı', () => {
    const g = girdiKur(SEZON, ZINCIR, ILERLEME);
    expect([...g.acikBayraklar]).toEqual(['SEASON_ENABLED']);
    const ids = cizilecekler(g).map(c => c.id);
    expect(ids).toEqual([
      'gun.zincir',
      'gun.hxp.giris',
      'gun.hxp.omegatsu',
      'gun.hxp.dusus',
      'gun.hxp.takas',
      'sezon.serit',
      'kalici.enUzunSeri',
      'kalici.enUzunZincir',
      'kalici.enYuksekAps',
    ]);
    // Haftalık sıra ve mühür sayısı iOS'ta da `nil` (PARK-SUNUCU): satır doğmaz.
    expect(g.haftalikSira).toBeNull();
    expect(g.muhurSayisi).toBeNull();
    // Tepe efor iOS `Int(rounded(.down))`.
    expect(g.enYuksekAps).toBe(11);
  });
  it('sezon kapalı: HXP ve sezon satırları gizli; kota tablosu gelse bile', () => {
    const g = girdiKur({ ...SEZON, available: false }, ZINCIR, ILERLEME);
    expect(g.acikBayraklar.size).toBe(0);
    const ids = cizilecekler(g).map(c => c.id);
    expect(ids.some(i => i.startsWith('gun.hxp.'))).toBe(false);
    expect(ids).not.toContain('sezon.serit');
    expect(ids).toContain('gun.zincir');
  });
  it('sunucu susuyorsa satır yok; null ile 0 ayrı', () => {
    expect(cizilecekler(bosGirdi())).toEqual([]);
    const g: GunDefteriGirdi = { ...bosGirdi(), acikBayraklar: new Set(['SEASON_ENABLED']), hxpKotalari: [KOTALAR[1]] };
    expect(cizilecekler(g).map(c => c.id)).toEqual(['gun.hxp.omegatsu']);
    expect(cizilecekler({ ...bosGirdi(), enUzunSeri: 0 }).map(c => c.okuma)).toEqual([{ tur: 'duz', deger: 0 }]);
    // Zincir hedefi 0 bir vaat değildir.
    expect(cizilecekler(girdiKur(undefined, { currentChain: 0, targetChain: 0 }, undefined))).toEqual([]);
    expect(ritimCizilecekleri(girdiKur(SEZON, ZINCIR, ILERLEME), 'HAFTA')).toEqual([]);
  });
  it('renk rolü: altın yalnız kalıcı sayıda; dolan kota söner', () => {
    const c = Object.fromEntries(cizilecekler(girdiKur(SEZON, ZINCIR, ILERLEME)).map(x => [x.id, x]));
    expect(sayiRengiRolu(c['kalici.enUzunSeri'])).toBe('brandGold');
    expect(sayiRengiRolu(c['gun.hxp.giris'])).toBe('solukIkincil');
    expect(sayiRengiRolu(c['gun.zincir'])).toBe('metin');
    expect(sayiRengiRolu(c['sezon.serit'])).toBe('metin');
  });
});

describe('WHAT REMAINS çekirdeği', () => {
  it('boş: okuma yok ya da bütün sayaçlar 0 (okunamayan dize 0 sayılır)', () => {
    expect(ledgerBosMu(undefined)).toBe(true);
    const d = (degerler: string[]) =>
      ({ sayaclar: degerler.map((deger, i) => ({ kod: `K${i}`, deger })), basamaklar: [], odulUygun: true, katalog: { ad: '', mantra: '', basamaklar: [] } }) as LedgerDurum;
    expect(ledgerBosMu(d(['0', '0']))).toBe(true);
    expect(ledgerBosMu(d(['0', '1.5']))).toBe(true);
    expect(ledgerBosMu(d(['0', '3']))).toBe(false);
  });
  it('basamak hâli iOS dallanma sırasıyla', () => {
    const hal = (ulasildi: boolean, toplandi: boolean) => ({ kod: 'A', ilerleme: 0, ulasildi, toplandi });
    expect(basamakHali(hal(true, true), false, 'A', 'A')).toBe('alindi');
    expect(basamakHali(hal(false, false), false, null, 'A')).toBe('kilitli');
    expect(basamakHali(undefined, true, null, 'A')).toBe('kilitli');
    expect(basamakHali(hal(true, false), false, null, 'A')).toBe('misafir');
    expect(basamakHali(hal(true, false), null, 'A', 'A')).toBe('aliniyor');
    expect(basamakHali(hal(true, false), null, 'B', 'A')).toBe('al');
  });
  it('metin: üretilmiş tablo TR verir; EN yedeği iOS tablosuyla birebir; anahtar adı basılmaz', () => {
    for (const k of Object.keys(WHAT_REMAINS_EN_YEDEK)) expect(wrt(k)).not.toBe(k);
    // Kod yedeği iOS `enYedek` = `en.lproj/WhatRemains.strings` — üretilmiş EN tablosuyla aynı olmalı.
    for (const [k, v] of Object.entries(WHAT_REMAINS_EN_YEDEK)) expect((en as Record<string, string>)[k]).toBe(v);
    mockDil.kod = 'tr';
    expect(wrt('whatRemains.title')).toBe((tr as Record<string, string>)['whatRemains.title']);
    expect(wrt('whatRemains.title')).not.toBe(WHAT_REMAINS_EN_YEDEK['whatRemains.title']);
  });
});

// ── Tel sözleşmeleri ─────────────────────────────────────────────────────

const katalogBasamak = (kod: string, esik: number) => ({
  kod,
  sayac: 'CHAINS',
  esik,
  adEn: `RUNG ${kod}`,
  satirEn: `Line ${kod}`,
  satirTr: `Satır ${kod}`,
  odulGold: 100,
  kanal: 'LEDGER',
});
const LEDGER = {
  sayaclar: [
    { kod: 'CHAINS', deger: '60' },
    { kod: 'DEEPEST_CHAIN', deger: '14' },
    { kod: 'LONGEST_WATCH', deger: '9' },
    { kod: 'PEAK_COMBO', deger: '0' },
  ],
  basamaklar: [
    { kod: 'CHAINS_50', ilerleme: 60, ulasildi: true, toplandi: false },
    { kod: 'CHAINS_250', ilerleme: 60, ulasildi: false, toplandi: false },
  ],
  odulUygun: true,
  katalog: {
    ad: 'WHAT REMAINS',
    mantra: 'M',
    sayaclar: [{ kod: 'CHAINS', adEn: 'C', adTr: 'Z', tur: 'TOPLAM', kanal: 'ZINCIR' }],
    basamaklar: [katalogBasamak('CHAINS_50', 50), katalogBasamak('CHAINS_250', 250)],
  },
};

describe('tel sözleşmeleri', () => {
  it('season/home: available zorunlu; progress ve kota opsiyonel; kota kalemi tam', () => {
    expect(sezonTelMi(SEZON)).toBe(true);
    expect(sezonTelMi({ available: false, rewardEligible: true })).toBe(true);
    expect(sezonTelMi({ available: 'true' })).toBe(false);
    expect(sezonTelMi({ ...SEZON, progress: { tier: '4' } })).toBe(false);
    expect(sezonTelMi({ ...SEZON, dailyQuota: [{ metric: 'LOGIN', dailyCap: 1, used: 1, remaining: 0 }] })).toBe(false);
    expect(kotaMi({ metric: 'LOGIN', xp: 1, dailyCap: 1.5, used: 1, remaining: 0 })).toBe(false);
    expect(sezonTelMi([])).toBe(false);
  });
  it('daily-challenge/status ve intel/progress', () => {
    expect(zincirTelMi(ZINCIR)).toBe(true);
    expect(zincirTelMi({ currentChain: 2 })).toBe(false);
    expect(ilerlemeTelMi(ILERLEME)).toBe(true);
    expect(ilerlemeTelMi({ longestStreak: 1, longestChainCount: null, bestPeakAps: null })).toBe(true);
    expect(ilerlemeTelMi({ longestChainCount: 3 })).toBe(false);
    expect(ilerlemeTelMi({ longestStreak: 1, bestPeakAps: 'x' })).toBe(false);
  });
  it('ledger ve claim', () => {
    expect(ledgerTelMi(LEDGER)).toBe(true);
    expect(ledgerTelMi({ ...LEDGER, odulUygun: undefined })).toBe(true);
    expect(ledgerTelMi({ ...LEDGER, sayaclar: [{ kod: 'CHAINS', deger: 60 }] })).toBe(false);
    expect(ledgerTelMi({ ...LEDGER, katalog: { ...LEDGER.katalog, basamaklar: [{ kod: 'X' }] } })).toBe(false);
    expect(toplamaSonucuMu({ basamakKodu: 'CHAINS_50', toplandi: true, tekrar: false, odulGold: 100 })).toBe(true);
    expect(toplamaSonucuMu({ basamakKodu: 'CHAINS_50', toplandi: true })).toBe(false);
  });
  it('sezon okuması 30 sn kapısı (iOS HighwayPassViewModel)', async () => {
    gunDefteriSifirla();
    mockGet.mockReset();
    mockGet.mockResolvedValue({ data: SEZON });
    let simdi = 5_000_000;
    await act(async () => sezonOkuIfStale(() => simdi));
    useSezonDeposu.setState({ sonOkuma: simdi });
    simdi += SEZON_BAYAT_PENCERESI_MS - 1;
    await act(async () => sezonOkuIfStale(() => simdi));
    expect(mockGet).toHaveBeenCalledTimes(1);
    simdi += 2;
    await act(async () => sezonOkuIfStale(() => simdi));
    expect(mockGet).toHaveBeenCalledTimes(2);
  });
});

// ── Ekran ────────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
// testID bileşenden yerel düğüme kadar birkaç düğümde durur: ilk = en dıştaki
// (onPress · erişilebilirlik), son = yerel düğüm (birleşmiş stil).
const hepsi = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => hepsi(r, id).length > 0;
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const h = hepsi(r, id);
  if (h.length === 0) throw new Error(`testID yok: ${id}`);
  return h[0];
};
const renkOf = (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const h = hepsi(r, id);
  const stil = [h[h.length - 1]?.props.style].flat(3) as ({ color?: string } | null | undefined)[];
  return [...stil].reverse().find(s => s && s.color)?.color;
};

type Yanit = unknown;
const yanitla = (y: Partial<Record<string, Yanit>>) => {
  mockGet.mockImplementation((yol: string) => {
    const v = y[yol];
    if (v === 'ASKIDA') return new Promise(() => undefined);
    if (v instanceof Error) return Promise.reject(v);
    return Promise.resolve(v ?? { data: undefined, error: { status: 404, message: `yok ${yol}` } });
  });
};
const TAM = {
  '/season/home': { data: SEZON },
  '/daily-challenge/status': { data: ZINCIR },
  '/intel/progress': { data: ILERLEME },
  '/ledger': { data: LEDGER },
};

let renk: ReturnType<typeof useTema>['renk'];
const TemaOku = () => {
  renk = useTema().renk;
  return null;
};

/** Söz zincirlerini (okuma → depo → yeni kök → yeni okuma) bir makro görevle boşaltır. */
const bekle = () =>
  act(async () => {
    await new Promise(res => setTimeout(res, 0));
  });

/** Açık ağaçlar: depolar sıfırlanmadan ÖNCE sökülür (sökülmemiş ağaç act dışında güncellenirdi). */
const aciklar: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(() => {
  act(() => aciklar.splice(0).forEach(a => a.unmount()));
});

const kur = async () => {
  act(() => aciklar.splice(0).forEach(a => a.unmount()));
  gunDefteriSifirla();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <>
        <TemaOku />
        <GunDefteriEkrani />
      </>,
    );
  });
  // 1: üç okuma yerleşir → KALICI katman → WHAT REMAINS kendi okumasını açar; 2: o da yerleşir.
  aciklar.push(r);
  await bekle();
  await bekle();
  return r;
};

const hamAnahtarYok = (r: ReactTestRenderer.ReactTestRenderer) =>
  expect(metinler(r).filter(x => /^(dayLedger|whatRemains)\.[a-zA-Z]/.test(x))).toEqual([]);

describe('GunDefteriEkrani', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
  });

  it('dört ucu okur (kimlik gövdeden geçmez)', async () => {
    yanitla(TAM);
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/season/home');
    expect(mockGet).toHaveBeenCalledWith('/daily-challenge/status');
    expect(mockGet).toHaveBeenCalledWith('/intel/progress');
    expect(mockGet).toHaveBeenCalledWith('/ledger');
  });

  it('veri: üç ritim, sayılar sunucudan, boş ritim başlık basmaz, arena yok', async () => {
    yanitla(TAM);
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('dayLedger.title'));
    expect(m).toContain(dt('dayLedger.mantra'));
    expect(m).toContain(dt('dayLedger.lore'));
    expect(idVar(r, 'gun-defteri-katman-GUN')).toBe(true);
    expect(idVar(r, 'gun-defteri-katman-HAFTA')).toBe(false);
    expect(idVar(r, 'gun-defteri-katman-SEZON')).toBe(true);
    expect(idVar(r, 'gun-defteri-katman-KALICI')).toBe(true);
    expect(idVar(r, 'gun-defteri-satir-gun.hxp.arena')).toBe(false);
    expect(idVar(r, 'gun-defteri-satir-kalici.muhurler')).toBe(false);
    expect(idVar(r, 'gun-defteri-bos')).toBe(false);
    const sayi = (id: string) => [bul(r, `gun-defteri-sayi-${id}`).props.children].flat().join('');
    expect(sayi('gun.zincir')).toBe('2/3');
    expect(sayi('gun.hxp.giris')).toBe('1/1');
    expect(sayi('gun.hxp.dusus')).toBe('7/30');
    expect(sayi('sezon.serit')).toBe('4');
    expect(sayi('kalici.enUzunZincir')).toBe('14');
    expect(sayi('kalici.enYuksekAps')).toBe('11');
    // Kalıcı ritim başlığı ALTIN, dönenler metin.
    expect(renkOf(r, 'gun-defteri-ritim-KALICI')).toBe(renk.brandGold);
    expect(renkOf(r, 'gun-defteri-ritim-GUN')).toBe(renk.metin);
    expect(renkOf(r, 'gun-defteri-sayi-kalici.enUzunSeri')).toBe(renk.brandGold);
    expect(renkOf(r, 'gun-defteri-sayi-gun.hxp.giris')).toBe(renk.solukIkincil);
    expect(renkOf(r, 'gun-defteri-sayi-gun.zincir')).toBe(renk.metin);
    expect(bul(r, 'gun-defteri-satir-gun.hxp.dusus').props.accessibilityLabel).toBe(
      dtf('dayLedger.a11y.quota', dt('dayLedger.row.gun.hxp.dusus'), 7, 30),
    );
    expect(m).toContain(dt('dayLedger.permanent.claim'));
    hamAnahtarYok(r);
  });

  it('dolan satır kendi cümlesini yazar; HXP tesellisi yalnız HXP dolunca', async () => {
    yanitla(TAM);
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dtf('dayLedger.day.capFull', dt('dayLedger.row.gun.hxp.giris'), 1, 1));
    expect(idVar(r, 'gun-defteri-dolu-gun.zincir')).toBe(false);
    expect(idVar(r, 'gun-defteri-teselli')).toBe(true);
    expect(m).toContain(dt('dayLedger.cap.counts'));

    // Yalnız zincir dolu: cümle var, HXP tesellisi YOK.
    yanitla({
      ...TAM,
      '/season/home': { data: { available: false } },
      '/daily-challenge/status': { data: { currentChain: 5, targetChain: 3 } },
    });
    const r2 = await kur();
    expect(metinler(r2)).toContain(dtf('dayLedger.day.capFull', dt('dayLedger.row.gun.zincir'), 3, 3));
    expect(idVar(r2, 'gun-defteri-teselli')).toBe(false);

    // Hiçbiri dolu değil: kota bloğu hiç yok.
    yanitla({ ...TAM, '/season/home': { data: { available: false } } });
    const r3 = await kur();
    expect(idVar(r3, 'gun-defteri-kota')).toBe(false);
  });

  it('açıklama tek: biri açılınca öteki kapanır; ikinci dokunuş kapatır', async () => {
    yanitla(TAM);
    const r = await kur();
    expect(idVar(r, 'gun-defteri-aciklama-gun.zincir')).toBe(false);
    act(() => bul(r, 'gun-defteri-bilgi-gun.zincir').props.onPress());
    expect(idVar(r, 'gun-defteri-aciklama-gun.zincir')).toBe(true);
    expect(metinler(r)).toContain(dt('dayLedger.info.source'));
    act(() => bul(r, 'gun-defteri-bilgi-kalici.enUzunSeri').props.onPress());
    expect(idVar(r, 'gun-defteri-aciklama-gun.zincir')).toBe(false);
    expect(idVar(r, 'gun-defteri-aciklama-kalici.enUzunSeri')).toBe(true);
    act(() => bul(r, 'gun-defteri-bilgi-kalici.enUzunSeri').props.onPress());
    expect(idVar(r, 'gun-defteri-aciklama-kalici.enUzunSeri')).toBe(false);
    // Ekran okuyucu: satırın kendi eylemi aynı anahtarı çevirir.
    act(() => bul(r, 'gun-defteri-satir-gun.zincir').props.onAccessibilityAction());
    expect(idVar(r, 'gun-defteri-aciklama-gun.zincir')).toBe(true);
  });

  it('boş: okumalar yerleşti ve hiç satır yok → boş cümle (satış yok)', async () => {
    yanitla({
      '/season/home': { data: { available: false } },
      '/daily-challenge/status': { data: { currentChain: 0, targetChain: 0 } },
      '/intel/progress': { data: { longestStreak: -1, longestChainCount: null, bestPeakAps: null } },
    });
    const r = await kur();
    expect(idVar(r, 'gun-defteri-bos')).toBe(true);
    expect(metinler(r)).toContain(dt('dayLedger.empty'));
    expect(idVar(r, 'gun-defteri-hata')).toBe(false);
    expect(idVar(r, 'what-remains')).toBe(false);
    hamAnahtarYok(r);
  });

  it('okunurken "boş" denmez', async () => {
    yanitla({ '/season/home': 'ASKIDA', '/daily-challenge/status': 'ASKIDA', '/intel/progress': 'ASKIDA' });
    const r = await kur();
    expect(idVar(r, 'gun-defteri-bos')).toBe(false);
    expect(idVar(r, 'gun-defteri-hata')).toBe(false);
    expect(idVar(r, 'gun-defteri-baslik')).toBe(true);
    expect(idVar(r, 'gun-defteri-lore')).toBe(true);
  });

  it('hata: üç okuma düşer → cümle TEK kez, "boş" DENMEZ', async () => {
    yanitla({
      '/season/home': new Error('ağ yok'),
      '/daily-challenge/status': new Error('ağ yok'),
      '/intel/progress': new Error('ağ yok'),
    });
    const r = await kur();
    expect(metinler(r).filter(x => x === 'ağ yok').length).toBe(1);
    expect(idVar(r, 'gun-defteri-bos')).toBe(false);
    expect(idVar(r, 'gun-defteri-lore')).toBe(true);
    hamAnahtarYok(r);
  });

  it('kısmi hata: sezon düşer, öteki satırlar yaşar; biçimsiz yanıt da hatadır', async () => {
    yanitla({ ...TAM, '/season/home': { data: undefined, error: { status: 503, message: 'down' } } });
    const r = await kur();
    expect(metinler(r)).toContain('down');
    expect(idVar(r, 'gun-defteri-satir-gun.zincir')).toBe(true);
    expect(idVar(r, 'gun-defteri-satir-gun.hxp.giris')).toBe(false);
    expect(idVar(r, 'gun-defteri-katman-SEZON')).toBe(false);

    yanitla({ ...TAM, '/daily-challenge/status': { data: { currentChain: '2' } } });
    const r2 = await kur();
    expect(idVar(r2, 'gun-defteri-hata')).toBe(true);
    expect(idVar(r2, 'gun-defteri-satir-gun.zincir')).toBe(false);
  });

  it('WHAT REMAINS: sayaçlar dize olduğu gibi, basamak hâlleri, toplama akışı', async () => {
    yanitla(TAM);
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(wrt('whatRemains.title'));
    expect(m).toContain(wrt('whatRemains.counter.CHAINS'));
    expect(m).toContain('60');
    expect(m).toContain('RUNG CHAINS_50');
    expect(m).toContain('Line CHAINS_50');
    expect(m).toContain('50');
    expect(idVar(r, 'what-remains-kilitli-CHAINS_250')).toBe(true);
    expect(bul(r, 'what-remains-al-CHAINS_50').props.accessibilityLabel).toBe('Take this rung. Reward: 100 gold.');

    let coz!: (v: unknown) => void;
    mockPost.mockReturnValue(new Promise(res => (coz = res)));
    act(() => {
      bul(r, 'what-remains-al-CHAINS_50').props.onPress();
    });
    expect(mockPost).toHaveBeenCalledWith('/ledger/claim', { rung: 'CHAINS_50' });
    // Toplama sürerken satır kendi hâlini söyler; çift dokunuş kapalı.
    expect(idVar(r, 'what-remains-aliniyor-CHAINS_50')).toBe(true);
    await act(async () => useToplamaDeposu.getState().topla('CHAINS_250'));
    expect(mockPost).toHaveBeenCalledTimes(1);

    const sonra = {
      ...LEDGER,
      basamaklar: [{ ...LEDGER.basamaklar[0], toplandi: true }, LEDGER.basamaklar[1]],
    };
    yanitla({ ...TAM, '/ledger': { data: sonra } });
    const onceki = mockGet.mock.calls.filter(c => c[0] === '/ledger').length;
    await act(async () => coz({ data: { basamakKodu: 'CHAINS_50', toplandi: true, tekrar: false, odulGold: 100 } }));
    await bekle();
    // Yerel bayrak ÇEVRİLMEZ: durum sunucudan YENİDEN okunur.
    expect(mockGet.mock.calls.filter(c => c[0] === '/ledger').length).toBe(onceki + 1);
    expect(idVar(r, 'what-remains-alindi-CHAINS_50')).toBe(true);
    expect(useToplamaDeposu.getState().sonAlinan?.kod).toBe('CHAINS_50');
    hamAnahtarYok(r);
  });

  it('WHAT REMAINS: tekrar ödemede tören yok; misafir önceden söylenir; claim hatası ledger hatasına', async () => {
    yanitla({ ...TAM, '/ledger': { data: { ...LEDGER, odulUygun: false } } });
    const r = await kur();
    expect(idVar(r, 'what-remains-misafir-CHAINS_50')).toBe(true);
    expect(idVar(r, 'what-remains-al-CHAINS_50')).toBe(false);

    mockPost.mockResolvedValue({ data: { basamakKodu: 'CHAINS_50', toplandi: false, tekrar: true, odulGold: 100 } });
    await act(async () => useToplamaDeposu.getState().topla('CHAINS_50'));
    expect(useToplamaDeposu.getState().sonAlinan).toBeNull();

    mockPost.mockResolvedValue({ data: undefined, error: { status: 403, message: 'link required' } });
    await act(async () => useToplamaDeposu.getState().topla('CHAINS_50'));
    expect(useLedgerDeposu.getState().hata).toBe('link required');
    expect(useToplamaDeposu.getState().toplanan).toBeNull();
  });

  it('WHAT REMAINS: okuma düşerse sebep söylenir; hepsi 0 ise "henüz değil"', async () => {
    yanitla({ ...TAM, '/ledger': new Error('ledger düştü') });
    const r = await kur();
    expect(idVar(r, 'what-remains-hata')).toBe(true);
    expect(metinler(r)).toContain('ledger düştü');
    expect(idVar(r, 'what-remains-bos')).toBe(false);

    yanitla({ ...TAM, '/ledger': { data: { ...LEDGER, sayaclar: LEDGER.sayaclar.map(s => ({ ...s, deger: '0' })) } } });
    const r2 = await kur();
    expect(idVar(r2, 'what-remains-bos')).toBe(true);
    expect(metinler(r2)).toContain(wrt('whatRemains.empty'));
    expect(idVar(r2, 'what-remains-basamaklar')).toBe(false);
  });

  it('TR: defter tablosu TR, basamak cümlesi sunucunun TR satırı; ham anahtar yok', async () => {
    mockDil.kod = 'tr';
    yanitla(TAM);
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain((tr as Record<string, string>)['dayLedger.title']);
    expect(m).toContain('Satır CHAINS_50');
    expect(m).not.toContain('Line CHAINS_50');
    hamAnahtarYok(r);
  });

  it('geri tuşu yığından çıkar', async () => {
    yanitla(TAM);
    const r = await kur();
    act(() => bul(r, 'sk-defter-gun-defteri-geri').props.onPress());
    expect(mockGeri).toHaveBeenCalled();
  });
});
