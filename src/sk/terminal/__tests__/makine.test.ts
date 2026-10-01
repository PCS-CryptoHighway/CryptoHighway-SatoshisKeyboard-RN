/**
 * Emir ve pozisyon DURUM MAKİNELERİ (A-9) — her geçiş tek tek.
 *
 *  E1 basış yalnız canlı + servis açık + teminat > 0 iken gönderir
 *  E2 gönderilirken ikinci basış yutulur (çift açılış yok)
 *  E3 açıldı → TP/SL/TRAIL temizlenir, teminat kalır (iOS C7)
 *  E4 reddedildi → tek satır hata, tekrar basılabilir
 *  E5 bayat kotasyon (eski teminatla) yok sayılır; teminat değişince kotasyon düşer
 *  E6 başka açılışın (başka clientKey) cevabı bu gönderimi bitirmez
 *  E7 kaldıraç sunucunun kotasyonundan (leverage ya da size/marj)
 *  P1 kapat → kapatılıyor → karne; pozisyon listeden iner, kayıt başa
 *  P2 kapanış 409 PRICE_OFFLINE → pozisyon AÇIK, neden kartta
 *  P3 409 POSITION_STATE_CHANGED → kayıttan alınıyor → aynı kayıt karnede
 *  P4 OFFLINE'da ve meşgulken CLOSE yutulur; CH_13 satırı SK yolundan kapatılamaz
 *  P5 WS kapanışı (gözcü) karneyi koyar; manuel cevapla aynı kayıt iki kez çıkmaz
 *  P6 tetik: gönderiliyor → tamam (DTO yerine) / hata (kart açık + satır)
 *  P7 LISTE yenilemesi yoldaki kartın aşamasını korur, kapananı düşürür
 *  P8 yeni açılış eski karneyi kapatır; KARNE_DUS satır kartına indirir
 */
import { EMIR_BASLANGIC, emirAzalt, kapatAcik, kotasyonAnahtari, POZISYON_BASLANGIC, pozisyonAzalt, tusAcik, type EmirDurumu, type PozisyonDurumu } from '../makine';
import type { KapaliIslemDTO, KotasyonDTO, PozisyonDTO, Sk1PozisyonDTO } from '../sozlesme';
import type { TerminalHatasi } from '../hata';

const kot = (ek: Partial<KotasyonDTO> = {}): KotasyonDTO => ({
  size: 250, qty: 0.003, entryPrice: 81000, openFee: 0.25, impactFee: 0, slippageUsd: 0.02, closeFee: 0.25,
  borrowPerHour: 0.003, collateral: 249.75, liqPrice: 300, openCosts: 0.27, leverage: 1, battery: { gold: 1, h2o: 0, networkFeeH2o: 0 },
  markPrice: 80992, priceAt: '2026-10-01T10:00:00.000Z', ...ek,
});

const yaz = (d: EmirDurumu, alan: 'marjMetni' | 'tpMetni' | 'slMetni' | 'trailMetni', metin: string) => emirAzalt(d, { tur: 'YAZ', alan, metin });
const hata = (tur: TerminalHatasi['tur']): TerminalHatasi => ({ tur });

describe('EMİR makinesi', () => {
  const dolu = () => yaz(yaz(yaz(EMIR_BASLANGIC, 'marjMetni', '250'), 'tpMetni', '90000'), 'trailMetni', '1');

  it('E1 basış yalnız canlı + servis açık + teminat > 0', () => {
    expect(emirAzalt(EMIR_BASLANGIC, { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true }).asama).toBe('bos');
    expect(emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: false, servisAcik: true }).asama).toBe('bos');
    expect(emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: false }).asama).toBe('bos');
    expect(emirAzalt(yaz(EMIR_BASLANGIC, 'marjMetni', '0'), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true }).asama).toBe('bos');
    const g = emirAzalt(dolu(), { tur: 'BAS', yon: 'short', clientKey: 'k1', canli: true, servisAcik: true });
    expect(g.asama).toBe('gonderiliyor');
    expect(g.clientKey).toBe('k1');
    expect(tusAcik(dolu(), true, true)).toBe(true);
    expect(tusAcik(dolu(), false, true)).toBe(false);
    expect(tusAcik(g, true, true)).toBe(false);
  });

  it('E2 gönderilirken ikinci basış yutulur', () => {
    const g = emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true });
    const iki = emirAzalt(g, { tur: 'BAS', yon: 'short', clientKey: 'k2', canli: true, servisAcik: true });
    expect(iki).toBe(g);
  });

  it('E3 açıldı → tetik metinleri temizlenir, teminat kalır', () => {
    const g = emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true });
    const a = emirAzalt(g, { tur: 'ACILDI', clientKey: 'k1' });
    expect(a).toMatchObject({ asama: 'bos', clientKey: null, marjMetni: '250', tpMetni: '', slMetni: '', trailMetni: '', hata: null });
  });

  it('E4 reddedildi → tek satır, tekrar basılabilir', () => {
    const g = emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true });
    const r = emirAzalt(g, { tur: 'REDDEDILDI', clientKey: 'k1', hata: hata('fiyatYok') });
    expect(r.asama).toBe('bos');
    expect(r.hata?.tur).toBe('fiyatYok');
    expect(r.tpMetni).toBe('90000'); // reddedilende form kalır
    expect(emirAzalt(r, { tur: 'BAS', yon: 'long', clientKey: 'k2', canli: true, servisAcik: true }).asama).toBe('gonderiliyor');
  });

  it('E5 bayat kotasyon yok sayılır; teminat değişince kotasyon düşer', () => {
    const d = yaz(EMIR_BASLANGIC, 'marjMetni', '250');
    const eskiAnahtar = kotasyonAnahtari(d);
    const yeni = yaz(d, 'marjMetni', '500');
    expect(emirAzalt(yeni, { tur: 'KOTASYON_GELDI', anahtar: eskiAnahtar, kotasyon: kot() })).toBe(yeni);
    const k = emirAzalt(yeni, { tur: 'KOTASYON_GELDI', anahtar: kotasyonAnahtari(yeni), kotasyon: kot({ size: 500 }) });
    expect(k.kotasyon?.size).toBe(500);
    expect(yaz(k, 'marjMetni', '600').kotasyon).toBeNull();
    expect(yaz(k, 'tpMetni', '1').kotasyon).not.toBeNull(); // tetik kotasyonu bozmaz
    expect(emirAzalt(k, { tur: 'SEMBOL', sembol: 'ETH' }).kotasyon).toBeNull();
    const d2 = emirAzalt(k, { tur: 'KOTASYON_DUSTU', anahtar: kotasyonAnahtari(k), hata: hata('rankedKapali') });
    expect(d2.kotasyon).toBeNull();
    expect(d2.hata?.tur).toBe('rankedKapali');
  });

  it('E6 başka anahtarın cevabı bu gönderimi bitirmez', () => {
    const g = emirAzalt(dolu(), { tur: 'BAS', yon: 'long', clientKey: 'k1', canli: true, servisAcik: true });
    expect(emirAzalt(g, { tur: 'ACILDI', clientKey: 'kX' })).toBe(g);
    expect(emirAzalt(g, { tur: 'REDDEDILDI', clientKey: 'kX', hata: hata('ulasilamadi') })).toBe(g);
  });

  it('E7 kaldıraç sunucudan: leverage, yoksa size/marj', () => {
    const d = yaz(EMIR_BASLANGIC, 'marjMetni', '100');
    expect(emirAzalt(d, { tur: 'KOTASYON_GELDI', anahtar: kotasyonAnahtari(d), kotasyon: kot({ leverage: 2 }) }).kaldirac).toBe(2);
    expect(emirAzalt(d, { tur: 'KOTASYON_GELDI', anahtar: kotasyonAnahtari(d), kotasyon: kot({ leverage: null, size: 150 }) }).kaldirac).toBe(1.5);
  });
});

const sk1 = (id: string, ek: Partial<Sk1PozisyonDTO> = {}): Sk1PozisyonDTO => ({
  rulesVersion: 'SK_1', id, marketId: 'BTC', side: 'long', mode: 'fun', leverage: 1, marginUsd: 250, collateralUsd: 249.75,
  sizeUsd: 250, qty: 0.003, entryPrice: 81000, markAtOpen: 80992, openedAt: '2026-10-01T10:00:00.000Z', tp: null, sl: null,
  trailPct: null, trailAnchor: null,
  feeSnapshot: { openFeeBps: 10, closeFeeBps: 10, borrowPctPerHour: 0.0012, slippageBps: 1, impactUsdPerBps: 2_500_000 },
  costsSoFar: { open: 0.25, impact: 0, slipEntry: 0.02 }, liqPrice: 300, status: 'OPEN', ...ek,
});

const ch13 = (id: string): PozisyonDTO => ({
  rulesVersion: 'CH_13', id, marketId: 'ETH', side: 'short', mode: 'classic', leverage: 3, marginUsd: 100, sizeUsd: 300,
  entryPrice: 3000, openedAt: '2026-09-01T10:00:00.000Z', tp: null, sl: null, status: 'OPEN',
});

const kayit = (id: string, ek: Partial<KapaliIslemDTO> = {}): KapaliIslemDTO => ({
  id, marketId: 'BTC', side: 'long', mode: 'fun', leverage: 1, marginUsd: 250, sizeUsd: 250, entryPrice: 81000, exitPrice: 81100,
  openedAt: '2026-10-01T10:00:00.000Z', closedAt: '2026-10-01T10:44:00.000Z', reason: 'manual', payoutUsd: 249.8, pnlNetUsd: -0.2,
  pnlPct: -0.08, gross: 0.3, costs: { open: 0.25, impact: 0, slippage: 0.04, borrow: 0.01, close: 0.25, total: 0.55 },
  breakEvenMovePct: 0.22, movePct: 0.12, atr15m: null, signature: null, signatureKeyId: null, signatureVersion: null, ...ek,
});

const listeli = (...p: PozisyonDTO[]): PozisyonDurumu => pozisyonAzalt(POZISYON_BASLANGIC, { tur: 'LISTE', pozisyonlar: p });

describe('POZİSYON makinesi', () => {
  it('P1 kapat → kapatılıyor → karne; liste dışı, kayıt başa', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'KAYIT', islemler: [kayit('eski')] });
    d = pozisyonAzalt(d, { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: true });
    expect(d.kartlar.a).toEqual({ asama: 'kapatiliyor', hata: null, clientKey: 'c1' });
    expect(kapatAcik(d, 'a', true)).toBe(false);
    d = pozisyonAzalt(d, { tur: 'KAPANDI', id: 'a', kayit: kayit('a') });
    expect(d.pozisyonlar).toHaveLength(0);
    expect(d.kartlar.a).toBeUndefined();
    expect(d.karne?.id).toBe('a');
    expect(d.islemler.map(t => t.id)).toEqual(['a', 'eski']);
  });

  it('P2 409 PRICE_OFFLINE → pozisyon açık, neden kartta', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: true });
    d = pozisyonAzalt(d, { tur: 'KAPAT_HATA', id: 'a', hata: hata('fiyatYok') });
    expect(d.pozisyonlar.map(p => p.id)).toEqual(['a']);
    expect(d.kartlar.a).toMatchObject({ asama: 'acik', hata: { tur: 'fiyatYok' } });
    expect(d.karne).toBeNull();
    expect(kapatAcik(d, 'a', true)).toBe(true);
  });

  it('P3 POSITION_STATE_CHANGED → kayıttan alınır, aynı kayıt karnede', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: true });
    d = pozisyonAzalt(d, { tur: 'KAPAT_HATA', id: 'a', hata: hata('durumDegisti') });
    expect(d.kartlar.a.asama).toBe('kayittanAliniyor');
    d = pozisyonAzalt(d, { tur: 'KAYITTAN', id: 'a', kayit: kayit('a', { reason: 'take-profit' }) });
    expect(d.karne?.reason).toBe('take-profit');
    expect(d.pozisyonlar).toHaveLength(0);
    // kayıt bulunamazsa da pozisyon iner (sunucu kapalı dedi), karne uydurulmaz
    let e = pozisyonAzalt(listeli(sk1('b')), { tur: 'KAPAT', id: 'b', clientKey: 'c2', canli: true });
    e = pozisyonAzalt(pozisyonAzalt(e, { tur: 'KAPAT_HATA', id: 'b', hata: hata('durumDegisti') }), { tur: 'KAYITTAN', id: 'b', kayit: null });
    expect(e.pozisyonlar).toHaveLength(0);
    expect(e.karne).toBeNull();
  });

  it('P4 OFFLINE ve meşgulken CLOSE yutulur; CH_13 SK yolundan kapanmaz', () => {
    const d = listeli(sk1('a'), ch13('c'));
    expect(pozisyonAzalt(d, { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: false })).toBe(d);
    expect(kapatAcik(d, 'a', false)).toBe(false);
    const m = pozisyonAzalt(d, { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: true });
    expect(pozisyonAzalt(m, { tur: 'KAPAT', id: 'a', clientKey: 'c2', canli: true })).toBe(m);
    expect(pozisyonAzalt(d, { tur: 'KAPAT', id: 'c', clientKey: 'c3', canli: true })).toBe(d);
  });

  it('P5 WS kapanışı karneyi koyar; aynı kayıt iki kez çıkmaz', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'WS_KAPANIS', kayit: kayit('a', { reason: 'trailing-stop' }) });
    expect(d.karne?.reason).toBe('trailing-stop');
    expect(d.pozisyonlar).toHaveLength(0);
    const ayni = pozisyonAzalt(d, { tur: 'WS_KAPANIS', kayit: kayit('a', { reason: 'trailing-stop' }) });
    expect(ayni).toBe(d);
    d = pozisyonAzalt(d, { tur: 'KAPANDI', id: 'a', kayit: kayit('a', { reason: 'trailing-stop' }) });
    expect(d.islemler.filter(t => t.id === 'a')).toHaveLength(1);
  });

  it('P6 tetik: gönderiliyor → tamam / hata', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'TETIK', id: 'a' });
    expect(d.kartlar.a.asama).toBe('tetikGonderiliyor');
    expect(pozisyonAzalt(d, { tur: 'TETIK', id: 'a' })).toBe(d); // meşgul
    expect(pozisyonAzalt(d, { tur: 'KAPAT', id: 'a', clientKey: 'x', canli: true })).toBe(d); // tetik yoldayken kapanış yok
    const t = pozisyonAzalt(d, { tur: 'TETIK_TAMAM', pozisyon: sk1('a', { tp: 90000 }) });
    expect((t.pozisyonlar[0] as Sk1PozisyonDTO).tp).toBe(90000);
    expect(t.kartlar.a.asama).toBe('acik');
    const h = pozisyonAzalt(d, { tur: 'TETIK_HATA', id: 'a', hata: { tur: 'tetikGecersiz', alan: 'tp' } });
    expect(h.kartlar.a).toMatchObject({ asama: 'acik', hata: { tur: 'tetikGecersiz', alan: 'tp' } });
  });

  it('P7 LISTE yoldaki kartı korur, kapananı düşürür', () => {
    let d = pozisyonAzalt(listeli(sk1('a'), sk1('b')), { tur: 'KAPAT', id: 'a', clientKey: 'c1', canli: true });
    d = pozisyonAzalt(d, { tur: 'LISTE', pozisyonlar: [sk1('a')] });
    expect(d.kartlar.a.asama).toBe('kapatiliyor');
    d = pozisyonAzalt(d, { tur: 'LISTE', pozisyonlar: [] });
    expect(d.kartlar.a).toBeUndefined();
  });

  it('P8 yeni açılış eski karneyi kapatır; KARNE_DUS satıra indirir', () => {
    let d = pozisyonAzalt(listeli(sk1('a')), { tur: 'KAPANDI', id: 'a', kayit: kayit('a') });
    const dus = pozisyonAzalt(d, { tur: 'KARNE_DUS' });
    expect(dus.karne).toBeNull();
    expect(dus.islemler[0].id).toBe('a');
    d = pozisyonAzalt(d, { tur: 'ACILDI', pozisyon: sk1('n') });
    expect(d.karne).toBeNull();
    expect(d.pozisyonlar.map(p => p.id)).toEqual(['n']);
    expect(pozisyonAzalt(d, { tur: 'ACILDI', pozisyon: sk1('n') }).pozisyonlar).toHaveLength(1);
  });
});
