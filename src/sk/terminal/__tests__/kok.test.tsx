/**
 * Terminal kökü ÇİZİM testi (A-9) — emülatör yokken ağacın kendisi ölçülür.
 * Ağ yok: servis deposu elle doldurulur, fiyat `beslemeSaati.tik` ile.
 *
 *  Ç1 yerleşim B sırası: MARKETS → başlık → grafik → NEW POSITION → OPEN
 *     POSITIONS → SIGNED TRADE RECORD → EQUIPPED KEYBOARD → LIVE FLOW
 *  Ç2 Ranked: başlık RANKED, Network fee satırı, batarya gold · H2O
 *  Ç3 OFFLINE: LONG/SHORT ve CLOSE sönük, kart nedenini yazar, fiyat "—"
 *  Ç4 LIVE: kartta pnl ve mark dolu, CLOSE açık; LONG basışı servise gider
 *  Ç5 karne → "Down to the record ›" → satır kartı
 *  Ç6 Verify: imzalı satır yerelde doğrulanır → "Valid ✓"; imzasız "unsigned"
 *  Ç7 servis kapalı: kayıt nedeni söyler (uydurma $0 yok)
 *  Ç8 %10 · MAX teminatı P1X bakiyesinden ÷100 (iOS `bakiyeUsd`; RN-6)
 *  Ç9 TR seçiliyken sanal $ TR kuralıyla, fiyat ikinci dilime dek en-US (KARAR 52)
 *  Ç10 LAST TRADE (X135, 575): bağlı, BTC sessiz, akış canlı — rozet LAST TRADE, ama LONG/SHORT ve CLOSE yine
 *      sönük (para yolu yalnız LIVE'da; sunucu aynı 5 s'de 409)
 */
import React from 'react';
import { createHash, generateKeyPairSync, sign } from 'crypto';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'acik', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
jest.mock('../../../hook/profile/profile.hook', () => ({ useWallet: () => ({ data: { usdBalance: '10000' } }) }));
jest.mock('../../../hook/inventory/inventory.hook', () => ({ useUserItem: () => ({ data: { availableQuantity: 7 } }) }));
jest.mock('../../kabuk/ustBarOzeti', () => ({ useUstBarTazele: () => () => {} }));

import { SkTerminalKoku } from '../SkTerminalKoku';
import { useTerminal } from '../servis';
import { tT } from '../dil';
import { beslemeSaati } from '../besleme';
import { kanonaCevir, kanonikMetin } from '../kural/kanon';
import { EMIR_BASLANGIC, POZISYON_BASLANGIC } from '../makine';
import type { KapaliIslemDTO, Sk1PozisyonDTO } from '../sozlesme';

const POZ: Sk1PozisyonDTO = {
  rulesVersion: 'SK_1', id: 'p1', marketId: 'BTC', side: 'long', mode: 'fun', leverage: 1, marginUsd: 250, collateralUsd: 249.73,
  sizeUsd: 250, qty: 250 / 81008.1, entryPrice: 81008.1, markAtOpen: 81000, openedAt: new Date(Date.now() - 60_000).toISOString(),
  tp: null, sl: null, trailPct: null, trailAnchor: null,
  feeSnapshot: { openFeeBps: 10, closeFeeBps: 10, borrowPctPerHour: 0.0012, slippageBps: 1, impactUsdPerBps: 2_500_000 },
  costsSoFar: { open: 0.25, impact: 0, slipEntry: 0.02 }, liqPrice: 162.32, status: 'OPEN',
};
const KAYIT: KapaliIslemDTO = {
  id: 't1', marketId: 'BTC', side: 'long', mode: 'fun', leverage: 1, marginUsd: 250, sizeUsd: 250, entryPrice: 81008.1,
  exitPrice: 81100, openedAt: '2026-10-01T10:00:00.000Z', closedAt: '2026-10-01T10:30:00.000Z', reason: 'take-profit',
  payoutUsd: 249.77, pnlNetUsd: -0.23, pnlPct: -0.092, gross: 0.28,
  costs: { open: 0.25, impact: 0, slippage: 0.03, borrow: 0.0015, close: 0.25, total: 0.5315 },
  breakEvenMovePct: 0.21, movePct: 0.12, atr15m: null, signature: null, signatureKeyId: null, signatureVersion: null,
};

const temizle = () =>
  useTerminal.setState({
    ...POZISYON_BASLANGIC,
    acik: true, neden: null, yukleniyor: false, pazarlar: [], imzaAnahtari: null, ayMaliyetiUsd: 0.53,
    dogrulamalar: {}, akis: { items: [], liq10m: { longs: 0, shorts: 0 } }, akisHatasi: null, emir: EMIR_BASLANGIC,
    yukle: async () => {}, yenile: async () => {}, akisYukle: async () => {},
  });

let r: ReactTestRenderer;
let qc: QueryClient;
/** X230: çizili ağaç. Aynı testte ikinci `ciz()` öncekini kapatır; yoksa store'a
 *  abone kalan ilk ağaç test dosyası kapandıktan sonra yeniden çizer ve hata
 *  aynı worker'daki sonraki dosyanın testine düşer (X114 D2 iki kez çiziyor). */
let cizili = false;
const agaclar: ReactTestRenderer[] = [];
const kapat = () => {
  if (!cizili) return;
  cizili = false;
  act(() => r.unmount());
};
const ciz = async (mod: 'fun' | 'ranked' = 'fun') => {
  kapat();
  // gcTime ∞: react-query'nin 5 dk'lık çöp zamanlayıcısı jest'i açık tutmasın.
  qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  await act(async () => {
    r = TestRenderer.create(
      <QueryClientProvider client={qc}>
        <SkTerminalKoku mod={mod} altPay={0} />
      </QueryClientProvider>,
    );
  });
  cizili = true;
  agaclar.push(r);
};
const bul = (id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (id: string) => bul(id).length > 0;
const metinler = () => r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [].concat(n.props.children).join(''));
const metin = (id: string) => bul(id).map(n => [].concat(n.props.children).join('')).join('');
const kapali = (id: string) => r.root.findAll(n => n.props.testID === id && n.props.accessibilityState)[0]?.props.accessibilityState?.disabled;

beforeEach(() => {
  beslemeSaati.sifirla();
  beslemeSaati.soketDegisti('acik');
  temizle();
});
afterEach(() => {
  kapat();
  qc?.clear();
});
// X230: dosya kapanırken açık ağaç kalmaz (kalan ağaç sonraki dosyada çizer).
afterAll(() => {
  expect(agaclar.filter(a => a.toJSON() !== null).length).toBe(0);
});

test('Ç1 yerleşim B sırası', async () => {
  await ciz();
  const sira = ['pazarlar', 'grafik-basligi', 'grafik', 'emir', 'pozisyonlar', 'kayit', 'klavye', 'akis'].map(k => `sk-terminal-${k}`);
  const hepsi = r.root.findAll(n => typeof n.type === 'string' && typeof n.props.testID === 'string' && sira.includes(n.props.testID)).map(n => n.props.testID);
  const tekil = hepsi.filter((v, i) => hepsi.indexOf(v) === i);
  expect(tekil).toEqual(sira);
  expect(metinler()).toEqual(expect.arrayContaining(['NEW POSITION · FUN · BTC', 'Network fee'].slice(0, 1)));
  expect(metinler()).not.toContain('Network fee');
  expect(metinler()).toContain('Waiting for the first big position…');
  expect(metinler()).toContain('batteries 7 gold');
});

// KARAR 75 (b) aynı rol: pozisyon satırının klavye adı sunucunun `keyboard` özetinden (artı dahil), kaldıraçtan türetilmez.
test('Ç1b açık pozisyonda kuşanılan klavyenin adı (Paragon +30, +0 değil)', async () => {
  const kb = { id: 'k1', name: "Satoshi's Keyboard Paragon +30", tier: 'paragon' as const, plus: 30, leverage: 5, serial: 12, legend: false, trialEndsAt: null };
  useTerminal.setState({ pozisyonlar: [{ ...POZ, leverage: 5, keyboard: kb }] });
  await ciz();
  expect(metinler()).toContain("Satoshi's Keyboard Paragon +30");
  expect(metinler()).not.toContain("Satoshi's Keyboard Paragon +0");
  // Kotasyon yokken EQUIPPED KEYBOARD kartı da açık pozisyonun özetini okur (satırla aynı ad).
  expect(metin('sk-terminal-klavye-ad')).toBe("Satoshi's Keyboard Paragon +30");
});

// iOS tur 15 (42245e8f, M7): ad YALNIZ sunucunun klavye özetinden; özet yoksa kart "—", pozisyon satırı adsız.
// Kaldıraç bandından "Standard +0" türetmek uydurmadır (kotasyon teminat yazılınca gelir).
test('Ç1c sunucu özeti yokken klavye adı türetilmez (Standard +0 değil)', async () => {
  useTerminal.setState({ pozisyonlar: [{ ...POZ, keyboard: null }] });
  await ciz();
  expect(metinler().filter(m => m.startsWith("Satoshi's Keyboard"))).toEqual([]);
  expect(metin('sk-terminal-klavye-ad')).toBe('—');
});

test('Ç1d kotasyon özetini getirince kart onu yazar', async () => {
  const kb = { id: null, name: "Satoshi's Keyboard Standard +0", tier: 'standard' as const, plus: 0, leverage: 1, serial: null, legend: false, trialEndsAt: null };
  useTerminal.setState({ emir: { ...EMIR_BASLANGIC, kaldirac: 1, kotasyon: { keyboard: kb } as never } });
  await ciz();
  expect(metin('sk-terminal-klavye-ad')).toBe("Satoshi's Keyboard Standard +0");
});

test('Ç2 Ranked farkları', async () => {
  await ciz('ranked');
  expect(var_('sk-terminal-ranked')).toBe(true);
  expect(metinler()).toContain('NEW POSITION · RANKED · BTC');
  expect(metinler()).toContain('Network fee');
});

test('Ç3 OFFLINE: tuşlar sönük, kart nedeni yazar', async () => {
  useTerminal.setState({ pozisyonlar: [POZ] });
  await act(async () => useTerminal.getState().emirOlayi({ tur: 'YAZ', alan: 'marjMetni', metin: '250' }));
  await ciz();
  expect(kapali('sk-terminal-long')).toBe(true);
  expect(kapali('sk-terminal-poz-kapat')).toBe(true);
  expect(metinler()).toContain('Feed offline · position frozen until prices return');
  expect(bul('sk-terminal-fiyat')[0].props.children).toBe('—');
});

test('Ç10 LAST TRADE: rozet LAST TRADE, para yolu kapalı', async () => {
  beslemeSaati.tik('BTC', 81500, Date.now() - 5_400);
  beslemeSaati.tik('ETH', 3000, Date.now() - 300);
  useTerminal.setState({ pozisyonlar: [POZ] });
  await act(async () => useTerminal.getState().emirOlayi({ tur: 'YAZ', alan: 'marjMetni', metin: '250' }));
  await ciz();
  expect(var_('sk-terminal-rozet-sonislem')).toBe(true);
  expect(var_('sk-terminal-rozet-cevrimdisi')).toBe(false);
  expect(kapali('sk-terminal-long')).toBe(true);
  expect(kapali('sk-terminal-short')).toBe(true);
  expect(kapali('sk-terminal-poz-kapat')).toBe(true);
});

test('Ç4 LIVE: kart dolu, CLOSE açık, LONG servise gider', async () => {
  beslemeSaati.tik('BTC', 81500);
  useTerminal.setState({ pozisyonlar: [POZ] });
  const ac = jest.fn(async () => true);
  useTerminal.setState({ ac });
  await act(async () => useTerminal.getState().emirOlayi({ tur: 'YAZ', alan: 'marjMetni', metin: '250' }));
  await ciz();
  expect(bul('sk-terminal-fiyat')[0].props.children).toBe('$81,500.00');
  expect(bul('sk-terminal-poz-pnl')[0].props.children).not.toBe('—');
  expect(kapali('sk-terminal-poz-kapat')).toBe(false);
  expect(kapali('sk-terminal-long')).toBe(false);
  const long = r.root.findAll(n => n.props.testID === 'sk-terminal-long' && n.props.onPressIn)[0];
  await act(async () => long.props.onPressIn());
  await act(async () => long.props.onPress());
  expect(ac).toHaveBeenCalledTimes(1); // basış = aksiyon; bırakış ikinci kez ateşlemez
  expect(ac).toHaveBeenCalledWith('long', 'fun', true);
});

test('Ç5 karne → satır kartı', async () => {
  useTerminal.setState({ karne: KAYIT, islemler: [KAYIT] });
  await ciz();
  expect(var_('sk-terminal-karne')).toBe(true);
  expect(metinler()).toContain('take-profit');
  const indir = r.root.findAll(n => n.props.testID === 'sk-terminal-karne-indir' && n.props.onPress)[0];
  await act(async () => indir.props.onPress());
  expect(var_('sk-terminal-karne')).toBe(false);
  expect(var_('sk-terminal-kayit-t1')).toBe(true);
});

test('Ç6 Verify yerelde; imzasız "unsigned"', async () => {
  const k = generateKeyPairSync('ed25519');
  const ham = (k.publicKey.export({ type: 'spki', format: 'der' }) as Buffer).subarray(12);
  const keyId = createHash('sha256').update(ham).digest('hex').slice(0, 16);
  const imzali: KapaliIslemDTO = {
    ...KAYIT,
    id: 't2',
    signature: sign(null, Buffer.from(kanonikMetin(kanonaCevir(KAYIT ? { ...KAYIT, id: 't2' } : KAYIT)!)), k.privateKey).toString('base64'),
    signatureKeyId: keyId,
    signatureVersion: 'v2-ed25519',
  };
  useTerminal.setState({ islemler: [imzali, KAYIT], imzaAnahtari: { keyId, publicKey: ham.toString('base64'), alg: 'ed25519' } });
  await ciz();
  expect(metinler()).toContain('unsigned');
  const dugme = r.root.findAll(n => n.props.testID === 'sk-terminal-dogrula-t2' && n.props.onPress)[0];
  await act(async () => dugme.props.onPress());
  expect(metinler()).toContain('VALID ✓');
});

test('Ç7 servis kapalı: neden yazılır', async () => {
  useTerminal.setState({ acik: false, neden: { tur: 'modulKapali' }, ayMaliyetiUsd: null, akis: null });
  await ciz();
  expect(metinler()).toContain('The terminal is not open on this server yet.');
  expect(metinler().some(m => m.startsWith('This month you paid'))).toBe(false);
  // X114 D2 (iOS X97 #10 `modulSatiri`): Live Flow modül kapalıyken kök ailesinin cümlesi.
  const akis = r.root.findAll(n => n.props.testID === 'sk-terminal-akis-durum' && typeof n.props.metin === 'string')[0];
  expect(akis.props.metin).toBe('NOT OPEN ON THIS SERVER');
});

test('X114 D2: akış hatası modül kapalı → sk.m3.durum.kapali (TR); öteki hâl terminal cümlesi aynen', async () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    useTerminal.setState({ acik: true, neden: null, akis: null, akisHatasi: { tur: 'modulKapali' } } as never);
    await ciz();
    const durum = () => r.root.findAll(n => n.props.testID === 'sk-terminal-akis-durum' && typeof n.props.metin === 'string')[0].props.metin;
    expect(durum()).toBe('BU SUNUCUDA AÇIK DEĞİL');
    useTerminal.setState({ akisHatasi: { tur: 'ulasilamadi' } } as never);
    await ciz();
    expect(durum()).toBe(tT('sk.terminal.hata.ag'));
  } finally {
    i18n.language = 'en';
    useTerminal.setState({ akisHatasi: null } as never);
  }
});

test('Ç8 %10 · MAX teminatı P1X bakiyesinden ÷100 (usdBalance 10000 P1X = $100)', async () => {
  await ciz();
  const cip = (oran: number) => r.root.findAll(n => n.props.testID === `sk-terminal-oran-${oran}` && n.props.onPress)[0];
  await act(async () => cip(0.1).props.onPress());
  expect(useTerminal.getState().emir.marjMetni).toBe('10.00');
  await act(async () => cip(1).props.onPress());
  expect(useTerminal.getState().emir.marjMetni).toBe('100.00');
});

test('Ç9 TR: sanal $ ve canlı fiyat TR kuralıyla ($250,00 · $81.500,00 — KARAR 52 i, R-K6)', async () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    beslemeSaati.tik('BTC', 81500);
    useTerminal.setState({ pozisyonlar: [POZ] });
    await ciz();
    expect(metinler()).toContain('$250,00');
    expect(metinler()).not.toContain('$250.00');
    expect(bul('sk-terminal-fiyat')[0].props.children).toBe('$81.500,00');
    expect(metinler()).not.toContain('$81,500.00');
    // Teminat çipleri (R-K6b): etiket TR yüzde, alan TR ondalık (binlik yok, K7).
    expect(metinler()).toContain('%10');
    expect(metinler()).not.toContain('10%');
    const cip = (oran: number) => r.root.findAll(n => n.props.testID === `sk-terminal-oran-${oran}` && n.props.onPress)[0];
    await act(async () => cip(0.1).props.onPress());
    expect(useTerminal.getState().emir.marjMetni).toBe('10,00');
  } finally {
    i18n.language = 'en';
  }
});
