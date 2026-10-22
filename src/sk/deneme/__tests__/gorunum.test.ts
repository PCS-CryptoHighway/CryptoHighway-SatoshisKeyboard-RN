/**
 * Blok 268 (T4 RN) — sunucu denemesinin saf türetimi (IOS-RN-TRIAL-MIMARI-NOTU §4, §9 T3/T4).
 *
 * Girdi: ortak test vektörü `__vektor__/gecis.json` — iOS Blok 267'nin
 * `tools/numbers/deneme_gecis_vektor.json`ünün BAYT BAYT kopyası (nöbet
 * `tools/nobet/deneme_vektor.py` iOS ile karşılaştırır). İki istemci aynı girdiden aynı
 * geçişi üretir; kural web `w-trial-221` `store/sunucu/deneme.ts` (`trialView` · `noteServerTrial` · `chipTrial`).
 *
 * G1 ilk cevapta gösterim yok · G2 yeni tier ∧ atMs>0 → tek açılım · G3 ended false→true → bitiş ·
 * G4 replay doğdu/düştü · G5 trial null → çip yok (GUIDE) · G7 kalan oyun saatiyle (−90 sn kayma).
 */
import vektor from '../__vektor__/gecis.json';
import {
  BITIYOR_MS,
  FAZ_WEB,
  cipMetni,
  denemeGorunumu,
  gecisBul,
  oyunSaati,
  sunucuFarki,
  sureMetni,
  ustBarCipi,
  kademeAdi,
} from '../gorunum';
import { denemeCoz, type DenemeDurumu } from '../../../services/skIlerleme/skIlerleme.service';

const ms = (iso: string | null) => (iso == null ? NaN : Date.parse(iso));
const coz = (t: unknown): DenemeDurumu | null => {
  if (t === null) return null;
  const d = denemeCoz(t);
  if (d === undefined) throw new Error('vektör trial çözülemedi');
  return d;
};

describe('vektör (iOS 267 ile ortak)', () => {
  it('sürüm 1 ve üç bölüm dolu', () => {
    expect(vektor.surum).toBe(1);
    expect(vektor.gecis.length).toBeGreaterThanOrEqual(11);
    expect(vektor.gorunum.length).toBeGreaterThanOrEqual(6);
    expect(vektor.saat.length).toBeGreaterThanOrEqual(2);
  });
  it('BITIYOR_MS = web sk-core trial.endWarnMs (30 sn)', () => {
    expect(BITIYOR_MS).toBe(30_000);
  });
});

describe.each(vektor.gecis.map(e => [e.ad, e] as const))('geçiş: %s', (_ad, e) => {
  it('beklenen açılım/bitiş', () => {
    const ilk = gecisBul(null, coz(e.onceki), e.oncekiSimdi ? ms(e.oncekiSimdi) : 0);
    expect(ilk.acilim).toBeNull();
    expect(ilk.bitis).toBeNull();
    const ikinci = gecisBul(ilk.gorulen, coz(e.yeni), ms(e.simdi));
    expect({ acilim: ikinci.acilim, bitis: ikinci.bitis }).toEqual(e.beklenen);
  });
});

describe.each(vektor.gorunum.map(e => [e.ad, e] as const))('görünüm: %s', (_ad, e) => {
  it('faz · kalan · klavye · sonraki okuma · çip', () => {
    const g = denemeGorunumu(coz(e.trial), ms(e.simdi));
    const b = e.beklenen;
    expect(FAZ_WEB[g.faz]).toBe(b.faz);
    expect(g.kalanMs).toBe(b.kalanMs);
    expect(g.klavye?.id ?? null).toBe(b.keyboardId);
    expect(g.sonrakiMs).toBe(b.dueAt == null ? null : ms(b.dueAt));
    const c = ustBarCipi(g, coz(e.trial));
    expect(c && { tier: c.tier, kalanMs: c.kalanMs, ending: c.bitiyor }).toEqual(b.cip);
  });
});

describe.each(vektor.saat.map(e => [e.ad, e] as const))('G7 saat: %s', (_ad, e) => {
  it('kalan = endsAt − (cihaz + sunucu farkı)', () => {
    const g = denemeGorunumu(coz(e.trial), oyunSaati(ms(e.cihaz), e.sunucuFarkiMs));
    expect(g.kalanMs).toBe(e.beklenen.kalanMs);
  });
});

describe('G7 RN kayması: serverNow okunduğu andaki farkla ileri sarılır (kurallar.ts kalanSaniye kalıbı)', () => {
  it('cihaz 90 sn ileri: fark −90 000 ms, kalan değişmez', () => {
    const okunduguAn = ms('2026-10-15T08:13:30.000Z');
    const fark = sunucuFarki('2026-10-15T08:12:00.000Z', okunduguAn);
    expect(fark).toBe(-90_000);
    const t = coz(vektor.saat[0].trial)!;
    const otuzSnSonra = denemeGorunumu(t, oyunSaati(okunduguAn + 30_000, fark));
    expect(otuzSnSonra.kalanMs).toBe(1_080_000 - 30_000);
  });
  it('bozuk serverNow → fark null (cihaz saati)', () => {
    expect(sunucuFarki('yok', 0)).toBeNull();
  });
});

describe('çip metni (web appbar:trial* ile aynı EN; ad = kademe adı, web tierName · iOS kademeAdi)', () => {
  const t = (_k: string, v: string) => v;
  it('mm:ss web fmtClock (yukarı yuvarlar)', () => {
    expect(sureMetni(1_080_000)).toBe('18:00');
    expect(sureMetni(14_001)).toBe('0:15');
    expect(sureMetni(-5)).toBe('0:00');
  });
  it('canlı: TRIAL mm:ss · KADEME', () => {
    expect(cipMetni({ tier: 'ancient', ad: 'Ancient', kalanMs: 1_080_000, bitiyor: false }, t)).toBe('TRIAL 18:00 · ANCIENT');
  });
  it('son 30 sn: TRIAL ENDS', () => {
    expect(cipMetni({ tier: 'legendary', ad: 'Legendary', kalanMs: 15_000, bitiyor: true }, t)).toBe('TRIAL ENDS 0:15 · LEGENDARY');
  });
  it('ad dilden bağımsız büyür (TR rozetinde "ANCİENT" olmaz)', () => {
    expect(cipMetni({ tier: 'ancient', ad: 'Ancient', kalanMs: 60_000, bitiyor: false }, t)).toContain('ANCIENT');
  });
});

describe('çip adı kademeden (sunucunun keyboards[].name\'i değil)', () => {
  const t0 = Date.parse('2026-10-15T08:12:00.000Z');
  it.each([
    ['ancient', 'Ancient'], ['legendary', 'Legendary'], ['paragon', 'Paragon'],
    ['ancient-legendary', 'Ancient Legendary'], ['pal', 'Primal Ancient Legendary'],
  ])('%s → %s (terminal BANTLAR = iOS SKKlavyeMerdiveni)', (tier, ad) => {
    expect(kademeAdi(tier)).toBe(ad);
  });
  it('sunucu adı farklı olsa da çip kademe adını yazar', () => {
    const tr = coz(JSON.parse(JSON.stringify(vektor.gorunum[1].trial)))!;
    tr.keyboards = tr.keyboards.map(k => ({ ...k, name: 'Satoshi\'s Keyboard Ancient +3' }));
    const c = ustBarCipi(denemeGorunumu(tr, t0), tr)!;
    expect(c.ad).toBe('Ancient');
  });
  it('bilinmeyen kademe → ham tier (uydurma ad yok)', () => {
    expect(kademeAdi('mythic')).toBe('mythic');
  });
});
