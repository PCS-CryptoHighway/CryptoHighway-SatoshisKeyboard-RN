/**
 * Piyasa ekranları — render (A-25). Sunucu ikiziyle gerçek bileşen ağacı:
 * dürüst boş hâller (EMPTY BOOK · QUIET BOOK · EMPTY), OFFLINE, sunucunun
 * sayısının birebir çizilmesi (holders), balina bandının yalnız gerçek
 * balinada çıkması, boş piyasadan TOKEN LAUNCH'a yol.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ManipulationEkrani } from '../ManipulationEkrani';
import { TokenLaunchEkrani } from '../TokenLaunchEkrani';
import { manipDeposuKur } from '../manipModeli';
import { launchDeposuKur } from '../launchModeli';
import { PiyasaIstekHatasi } from '../servis';
import { PiyasaNabzi } from '../nabiz';
import { balina, detay, enstruman, kart, klavye, pozisyon, sunucuKur } from '../__yardim__/sunucu';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
// Blok 87 aynası (iOS tur 16 `SKManipBileti.kapanisEtiketi`): manip kapanış etiketi m3 tablosundan
// okunur, terminalin sebep adından değil. Terminal sebebi burada tanınır bir izle döner: sızarsa test görür.
jest.mock('../../terminal/SkPozisyonPaneli', () => ({
  ...jest.requireActual('../../terminal/SkPozisyonPaneli'),
  sebepMetni: (s: string) => `§${s}`,
}));
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

/** Her istek bir öncekinden 1 sn sonra: kenetleme hiç beklemez (sıra testte belirleyici). */
const anindaNabiz = () => {
  let an = 0;
  return new PiyasaNabzi(() => (an += 1000), () => 0, () => undefined);
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  mockNavigate.mockReset();
});

const ciz = async (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(el);
  });
  await act(async () => {
    await new Promise(res => setImmediate(res));
  });
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
/** Pressable'ın yerli düğümü `onClick` taşır (kabuk testleriyle aynı yol). */
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => {
    n.props.onClick ? n.props.onClick() : n.props.onPress?.();
  });
};
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  const topla = (x: unknown): string =>
    typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(topla).join('') : '';
  return n ? topla(n.props.children) : undefined;
};
const tumMetin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat().filter(c => typeof c === 'string' || typeof c === 'number').join(''))
    .join('\n');

describe('Manipulation ekranı', () => {
  it('ağ yok → OFFLINE tek satırı; kart, defter, board çizilmez', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockRejectedValue(new PiyasaIstekHatasi('ulasilamadi'));
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-durum-satir')).toBe('OFFLINE · NOT CONNECTED');
    expect(var_(r, 'sk-manip-defter')).toBe(false);
    expect(var_(r, 'sk-manip-board')).toBe(false);
  });

  it('bayrak kapalı → NOT OPEN ON THIS SERVER', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockRejectedValue(new PiyasaIstekHatasi('modulKapali', 404));
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-durum-satir')).toBe('NOT OPEN ON THIS SERVER');
  });

  it('piyasada token yok → EMPTY satırı + LAUNCH A TOKEN (TOKEN LAUNCH yoluna) + gerçek board', async () => {
    const s = sunucuKur();
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-bos-satir')).toBe('EMPTY · NO TOKEN ON THE MARKET YET');
    expect(metin(r, 'sk-manip-board-bos')).toBe('EMPTY · NO REALIZED TRADES TODAY');
    await bas(r, 'sk-manip-lansmana-git');
    // A-13 kaydı: TOKEN LAUNCH gerçek ekran (`src/sk/ekranlar/piyasa/rotalar.ts`).
    expect(mockNavigate).toHaveBeenCalledWith('SkPiyasaTokenLaunch', undefined);
  });

  it('enstrüman var, kimse emir koymamış → EMPTY BOOK, QUIET BOOK, EMPTY TAPE; kademe 0', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-defter-bos')).toBe('EMPTY BOOK · NO OPEN LIMIT ORDERS');
    expect(metin(r, 'sk-manip-sakin')).toBe('QUIET BOOK · NO WHALE, PUMP OR DUMP IN 30 S');
    expect(metin(r, 'sk-manip-serit-bos')).toBe('EMPTY · NO TRADES YET');
    expect(var_(r, 'sk-manip-balina-bandi')).toBe(false);
    expect(var_(r, 'sk-manip-alarm')).toBe(false);
    // Orta satır = eğri fiyatı (sunucunun), mum yok → dürüst boşluk.
    expect(metin(r, 'sk-manip-egri-fiyati')).toBe('$0.00003450');
    expect(metin(r, 'sk-piyasa-mum-bos')).toBe('NO CANDLES YET');
  });

  it('gerçek balina (son 30 sn) → alarm rozeti + bant; sunucunun tutarı ve yüzdesi', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    s.balinalar.mockResolvedValue({
      instrument: 'L1',
      windowMs: 1_800_000,
      whales: [balina({ at: new Date(Date.now() - 5000).toISOString(), sizeUsd: 5000, movePct: 0.2 })],
    });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(var_(r, 'sk-manip-balina-bandi')).toBe(true);
    expect(tumMetin(r)).toContain('BOUGHT $5,000.00 AT ONCE');
    expect(tumMetin(r)).toContain('WHALE BUY HASH +20.0%');
  });

  it('açık pozisyon → bilet kapısı konuşur (One open position per token.)', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ myPosition: true })] });
    s.benimDurumum.mockResolvedValue({ instrument: 'L1', bag: null, openOrders: [], position: pozisyon(), markPrice: 1 });
    s.pozisyonlar.mockResolvedValue({ positions: [pozisyon()] });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(tumMetin(r)).toContain('One open position per token.');
    expect(bul(r, 'sk-manip-ac')[0].props.accessibilityState.disabled).toBe(true);
    expect(var_(r, 'sk-manip-pozisyon-P1')).toBe(true);
  });

  // KARAR 75 (b) · Server Blok 73: manip pozisyonu terminalle aynı klavyeden; satır terminal gibi klavye adını taşır.
  it('açık pozisyon → kuşanılan klavyenin adı (sunucunun)', async () => {
    const s = sunucuKur();
    const p = pozisyon({ leverage: 50, gold: 50, keyboard: klavye({ name: "Satoshi's Keyboard Paragon +30", tier: 'paragon', plus: 30, leverage: 50 }) });
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ myPosition: true })] });
    s.pozisyonlar.mockResolvedValue({ positions: [p] });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-pozisyon-klavye-P1')).toBe("Satoshi's Keyboard Paragon +30");
    // KARAR 62 (b): etiket rolü büyük harf; kaldıracın x'i küçük kalır.
    expect(tumMetin(r)).toContain('50.0x · $500.00');
  });

  it('KARAR 75 öncesi satır (keyboard null) → klavye adı uydurulmaz', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ myPosition: true })] });
    s.pozisyonlar.mockResolvedValue({ positions: [pozisyon({ keyboard: null })] });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(var_(r, 'sk-manip-pozisyon-P1')).toBe(true);
    expect(var_(r, 'sk-manip-pozisyon-klavye-P1')).toBe(false);
    expect(tumMetin(r)).not.toContain("Satoshi's Keyboard");
  });

  // iOS `SKManipBileti.kapanisEtiketi` (tur 16, Blok 87): sunucunun kapattığı pozisyon (trial-ended ·
  // legend-lost, Server Blok 83 KARAR 75 b) CLOSED yerine m3 `piyasa.pozisyon.denemeBitti` / `.klavyeKaybedildi`.
  it('sunucu kapattı → kapanan satırın etiketi m3 anahtarı (TRIAL ENDED · KEYBOARD LOST)', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    const kapali = { status: 'CLOSED' as const, closedAt: '2026-10-01T08:00:00.000Z', markPrice: null, unrealizedUsd: null };
    s.pozisyonlar.mockResolvedValue({
      positions: [
        pozisyon({ ...kapali, id: 'P2', closeReason: 'trial-ended', pnlUsd: -3 }),
        pozisyon({ ...kapali, id: 'P3', closeReason: 'manual', pnlUsd: 2 }),
        pozisyon({ ...kapali, id: 'P4', closeReason: 'legend-lost', pnlUsd: -1 }),
        pozisyon({ ...kapali, id: 'P5', status: 'LIQUIDATED', closeReason: 'liquidation', pnlUsd: -10 }),
      ],
    });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-manip-kapanis-P2')).toMatch(/^TRIAL ENDED · /);
    expect(metin(r, 'sk-manip-kapanis-P4')).toMatch(/^KEYBOARD LOST · /);
    expect(metin(r, 'sk-manip-kapanis-P3')).toMatch(/^CLOSED · /);
    expect(metin(r, 'sk-manip-kapanis-P5')).toMatch(/^LIQUIDATED · /);
    // Sebep etiketin yerine geçer: ikinci bir sebep satırı ya da düz CLOSED tekrarı yok.
    expect(tumMetin(r)).not.toContain('trial ended');
    expect(tumMetin(r)).not.toContain('keyboard lost');
    expect(tumMetin(r).match(/CLOSED · /g)).toHaveLength(1);
    expect(tumMetin(r)).not.toContain('§');
    // iOS `.rdlYazi(.etiket)`: satır etiket rolüyle çizilir (metin zaten büyük; rol tipografiyi de taşır).
    const rol = (id: string) => r.root.findAll(n => n.props.testID === id && typeof n.props.rol === 'string')[0]?.props.rol;
    expect(['P2', 'P3', 'P4', 'P5'].map(id => rol(`sk-manip-kapanis-${id}`))).toEqual(['etiket', 'etiket', 'etiket', 'etiket']);
  });

  it('TR: kapanış etiketi DENEME BİTTİ · KLAVYE KAYBEDİLDİ (m3 tablosu, büyük harf saklı)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      const s = sunucuKur();
      s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
      const kapali = { status: 'CLOSED' as const, closedAt: '2026-10-01T08:00:00.000Z', markPrice: null, unrealizedUsd: null };
      s.pozisyonlar.mockResolvedValue({
        positions: [
          pozisyon({ ...kapali, id: 'P2', closeReason: 'trial-ended', pnlUsd: -3 }),
          pozisyon({ ...kapali, id: 'P4', closeReason: 'legend-lost', pnlUsd: -1 }),
        ],
      });
      const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
      expect(metin(r, 'sk-manip-kapanis-P2')).toMatch(/^DENEME BİTTİ · /);
      expect(metin(r, 'sk-manip-kapanis-P4')).toMatch(/^KLAVYE KAYBEDİLDİ · /);
      expect(tumMetin(r)).not.toContain('§');
    } finally {
      i18n.language = 'en';
    }
  });

  it('enstrüman durumu Prisma BÜYÜK harfi → doğru rozet (GRADUATED)', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ status: 'GRADUATED' })] });
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(var_(r, 'sk-piyasa-durum-graduated')).toBe(true);
  });
});

describe('Token Launch ekranı', () => {
  it('ağ yok → OFFLINE; form çizilmez (istek kurulamaz)', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockRejectedValue(new PiyasaIstekHatasi('ulasilamadi'));
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-launch-durum-satir')).toBe('OFFLINE · NOT CONNECTED');
    expect(var_(r, 'sk-launch-form')).toBe(false);
  });

  it('boş akış → dürüst boş + form açık; LAUNCH tuşu sebebiyle kapalı', async () => {
    const s = sunucuKur();
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-launch-akis-bos')).toBe('EMPTY · NO LAUNCH IN THE LAST 90 MIN · BE THE FIRST');
    expect(var_(r, 'sk-launch-form')).toBe(true);
    expect(var_(r, 'sk-launch-detay')).toBe(false);
    expect(bul(r, 'sk-launch-form-baslat')[0].props.accessibilityState.disabled).toBe(true);
    expect(tumMetin(r)).toContain('Enter a name (2–24) and a ticker (2–8) first.');
  });

  it('holders = sunucunun sayısı, çizimde birebir (akış + detay)', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ id: 'K1', holders: 7 })] });
    s.lansmanDetayi.mockResolvedValue(detay({ id: 'K1', holders: 7 }));
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-launch-holders-K1')).toBe('7 HOLDERS');
    expect(metin(r, 'sk-launch-detay-holders')).toBe('7');
  });

  it('çanta: "IF SOLD NOW" sunucunun değeri; satış tuşları çizilir', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart()] });
    s.lansmanDetayi.mockResolvedValue(detay({ bag: { amount: 100, devAmount: 0, costUsd: 10, valueIfSoldNowUsd: 12.5, pnlUsd: 2.5 } }));
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    expect(metin(r, 'sk-launch-canta-simdi')).toBe('$12.50 (+$2.50)');
    expect(var_(r, 'sk-launch-sat-50')).toBe(true);
  });

  it('EXPIRED lansman → BUY kapalı ve sebebi yazılı', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ status: 'expired' })] });
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    expect(bul(r, 'sk-launch-al')[0].props.accessibilityState.disabled).toBe(true);
    expect(tumMetin(r)).toContain('Expired. No trade for 6 h; selling stays open.');
  });

  it('kurucu: rug iki adımlı onay (ilk basış satmaz)', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ mine: true })] });
    s.lansmanDetayi.mockResolvedValue(
      detay({ mine: true, creatorIsYou: true, bag: { amount: 600, devAmount: 600, costUsd: 5, valueIfSoldNowUsd: 6, pnlUsd: 1 }, creatorFees: { unpaidUsd: 0, totalUsd: 0, claimedToday: false } }),
    );
    const r = await ciz(<TokenLaunchEkrani depo={launchDeposuKur(s, anindaNabiz())} />);
    await bas(r, 'sk-launch-rug');
    expect(s.islem).not.toHaveBeenCalled();
    expect(tumMetin(r)).toContain('CONFIRM · SELL THE WHOLE LAUNCH BAG');
    await bas(r, 'sk-launch-rug');
    expect(s.islem).toHaveBeenCalledWith('L1', false, 600, true);
    // Ücret 0 → CLAIM kapalı, sebebi yazılı.
    expect(bul(r, 'sk-launch-ucret')[0].props.accessibilityState.disabled).toBe(true);
  });
});

describe('itilen ekran başlığı', () => {
  it('itilen: kendi başlığı + geri; dünya içinde başlık yok', async () => {
    const s = sunucuKur();
    const r = await ciz(<ManipulationEkrani depo={manipDeposuKur(s, anindaNabiz())} />);
    expect(var_(r, 'sk-manip-geri')).toBe(true);
    act(() => son?.unmount());
    const r2 = await ciz(<ManipulationEkrani dunya="terminal" depo={manipDeposuKur(sunucuKur(), anindaNabiz())} />);
    expect(var_(r2, 'sk-manip-geri')).toBe(false);
  });
});
