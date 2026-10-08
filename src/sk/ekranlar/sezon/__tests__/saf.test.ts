/**
 * A-19 · saf kararlar — iOS `origin/sk` karşılıklarıyla aynı çıktı.
 * Her beklenen değerin yanında iOS kaynağı yazılı; değer elle UYDURULMADI,
 * iOS fonksiyonunun kuralından türetildi.
 */
import { bicimle, bitisGunu, hms, isoMs, kalanSaniye, kelimeMi, kesin, kisaSayi, ledger, sezonBasligi, sonPencereMi, zeroSira } from '../bicim';
import {
  arsivBekleyen,
  dugumDurumu,
  hxpKaynaklari,
  kavsakMi,
  misafirUyarisi,
  toplanabilirMi,
  otobanKaydirmasi,
  premiumCtaGorunur,
  sezonIcerigi,
  siradakiTas,
  sutunlar,
  xpCubugu,
} from '../gecis';
import { kademeKarari, premiumKarari, vipKarari } from '../kutlama';
import { durumHapi, etkinlikGorunumu, geriSayim, katilimCipi, kosanYok } from '../takvim';
import { basamakDurumu, cerceveKademesi, merdivenOrani, merdivenVar, odenekVar } from '../vip';
import type { SezonBilgisi, SezonIlerlemesi, SezonKademesi } from '../tipler';

const T0 = Date.parse('2026-10-01T12:00:00.000Z');

describe('bicim — String(format:) · TimeWindow · TrueScale · formatToShortNumber', () => {
  it('bicimle: sıralı ve konumlu yer tutucular', () => {
    expect(bicimle('Tier %d Claimed', 7)).toBe('Tier 7 Claimed');
    expect(bicimle('+%@ Gold', '1,500')).toBe('+1,500 Gold');
    expect(bicimle('Rank %1$d–%2$d', 4, 10)).toBe('Rank 4–10');
    expect(bicimle('#%1$d OF %2$@ %3$@', 3, '1.2K', 'STORMBORN')).toBe('#3 OF 1.2K STORMBORN');
    expect(bicimle('%1$@: %2$d of %3$d today', 'Daily login', 1, 1)).toBe('Daily login: 1 of 1 today');
    expect(bicimle('100%% sure %ld', 5)).toBe('100% sure 5');
  });

  it('ledger / hms — TimeWindow.ledger / hms', () => {
    expect(ledger(2 * 86400 + 6 * 3600 + 59)).toBe('2d 6h');
    expect(ledger(2 * 3600 + 11 * 60 + 5)).toBe('2h 11m');
    expect(ledger(-5)).toBe('0h 0m');
    expect(hms(47 * 3600 + 59 * 60 + 59)).toBe('47h 59m 59s');
    expect(hms(65)).toBe('0h 01m 05s');
  });

  it('kalanSaniye: kesirli + düz ISO; çözülemezse null', () => {
    expect(kalanSaniye('2026-10-01T13:00:00.000Z', T0)).toBe(3600);
    expect(kalanSaniye('2026-10-01T13:00:00Z', T0)).toBe(3600);
    expect(kalanSaniye('2026-10-01T11:59:59.500Z', T0)).toBe(0); // Int() sıfıra doğru kırpar
    expect(kalanSaniye('dün', T0)).toBeNull();
    expect(isoMs('2026-10-01')).toBeNull();
  });

  it('sonPencereMi: ≤ 48 sa ve > 0', () => {
    expect(sonPencereMi('2026-10-03T12:00:00.000Z', T0)).toBe(true); // tam 48 sa
    expect(sonPencereMi('2026-10-03T12:00:01.000Z', T0)).toBe(false);
    expect(sonPencereMi('2026-10-01T11:00:00.000Z', T0)).toBe(false); // geçti
  });

  it('kesin: en-US gruplama, floor', () => {
    expect(kesin(1500, 'en')).toBe('1,500');
    expect(kesin(1234567, 'en')).toBe('1,234,567');
    expect(kesin(999, 'en')).toBe('999');
    expect(kesin(12.9, 'en')).toBe('12');
  });

  it('kisaSayi: floor, .0 temizliği, 999.9 kıskacı', () => {
    expect(kisaSayi(15, 'en')).toBe('15');
    expect(kisaSayi(1000, 'en')).toBe('1K');
    expect(kisaSayi(1250, 'en')).toBe('1.2K');
    expect(kisaSayi(1299, 'en')).toBe('1.2K'); // floor — lehine yuvarlama yok
    expect(kisaSayi(150000, 'en')).toBe('150K');
    expect(kisaSayi(999_999, 'en')).toBe('999.9K');
    expect(kisaSayi(2_500_000, 'en')).toBe('2.5M');
    expect(kisaSayi(12.345, 'en')).toBe('12.34');
    // TR (KARAR 52 i): aynı rakam, TR ayraç; kademe harfi sanal $ `kisa` ile aynı.
    expect(kisaSayi(1250, 'tr')).toBe('1,2\u00A0B');
    expect(kisaSayi(2_500_000, 'tr')).toBe('2,5\u00A0Mn');
    expect(kisaSayi(12.345, 'tr')).toBe('12,34');
    expect(kesin(1234567, 'tr')).toBe('1.234.567');
  });

  it('ZeroLaw: sıra yoksa UNSEALED, kelime punto düşer', () => {
    expect(zeroSira(undefined)).toBe('UNSEALED');
    expect(zeroSira(0)).toBe('UNSEALED');
    expect(zeroSira(4)).toBe('#4');
    expect(kelimeMi('UNSEALED')).toBe(true);
    expect(kelimeMi('#4')).toBe(true); // iOS isWord: ilk karakter rakam değil
    expect(kelimeMi('4')).toBe(false);
  });

  it('sezonBasligi: eyebrow ile çakışan önek düşer', () => {
    expect(sezonBasligi('HIGHWAY PASS — SEASON 1')).toBe('SEASON 1');
    expect(sezonBasligi('Highway Pass: Season 2')).toBe('Season 2');
    expect(sezonBasligi('SEASON 3')).toBe('SEASON 3');
    expect(sezonBasligi('HIGHWAY PASS')).toBe('HIGHWAY PASS');
  });

  it('bitisGunu: dilin kısa tarihi; çözülemezse null', () => {
    expect(bitisGunu('2026-09-06T10:00:00.000Z', 'en')).toBe('Sep 6');
    expect(bitisGunu('bozuk', 'en')).toBeNull();
  });
});

// ── Highway Pass ─────────────────────────────────────────────────────────

const sezon = (o: Partial<SezonBilgisi> = {}): SezonBilgisi => ({
  code: 'S1',
  title: 'HIGHWAY PASS — SEASON 1',
  endsAt: '2026-11-01T00:00:00.000Z',
  maxTier: 50,
  xpPerTier: 1000,
  hasPremium: true,
  premiumPurchasable: true,
  archived: false,
  ...o,
});
const ilerleme = (o: Partial<SezonIlerlemesi> = {}): SezonIlerlemesi => ({
  xp: 12390,
  tier: 12,
  premium: false,
  xpIntoTier: 390,
  xpForNextTier: 1000,
  ...o,
});
const kademe = (tier: number, track: string, o: Partial<SezonKademesi> = {}): SezonKademesi => ({
  tier,
  track,
  deltaGold: 0,
  items: [],
  claimed: false,
  claimable: false,
  ...o,
});

describe('gecis — HighwayPassView kararları', () => {
  it('içerik kapısı: available + maxTier>0 + progress + tiers', () => {
    const tam = { available: true, season: sezon(), progress: ilerleme(), tiers: [] };
    expect(sezonIcerigi(tam)).not.toBeNull();
    expect(sezonIcerigi({ ...tam, available: false })).toBeNull();
    expect(sezonIcerigi({ ...tam, season: sezon({ maxTier: 0 }) })).toBeNull();
    expect(sezonIcerigi({ ...tam, tiers: undefined })).toBeNull();
    expect(sezonIcerigi(undefined)).toBeNull();
  });

  it('premium CTA yalnız premiumPurchasable === true ve şerit yokken (eski sunucu → yok)', () => {
    expect(premiumCtaGorunur(sezon(), ilerleme())).toBe(true);
    expect(premiumCtaGorunur(sezon({ premiumPurchasable: undefined }), ilerleme())).toBe(false);
    expect(premiumCtaGorunur(sezon({ premiumPurchasable: false }), ilerleme())).toBe(false);
    expect(premiumCtaGorunur(sezon(), ilerleme({ premium: true }))).toBe(false);
  });

  it('misafir uyarısı yalnız açık false', () => {
    expect(misafirUyarisi({ available: true, rewardEligible: false })).toBe(true);
    expect(misafirUyarisi({ available: true })).toBe(false);
    expect(misafirUyarisi({ available: true, rewardEligible: true })).toBe(false);
  });

  it('KARAR 53 (d): linkRequired düğümü toplanabilir SAYILMAZ, bağlama durumuna düşer; uyarı görünür', () => {
    const kapali = kademe(3, 'PREMIUM', { claimable: true, linkRequired: true });
    expect(dugumDurumu(kapali, true)).toBe('linkRequired');
    expect(toplanabilirMi(kapali)).toBe(false);
    expect(toplanabilirMi(kademe(3, 'FREE', { claimable: true }))).toBe(true); // eski sunucu: alan yok → açık
    expect(toplanabilirMi(kademe(3, 'FREE', { claimable: true, linkRequired: false }))).toBe(true);
    expect(dugumDurumu(kademe(3, 'FREE', { claimed: true, claimable: false, linkRequired: true }), false)).toBe('claimed');
    expect(misafirUyarisi({ available: true, rewardEligible: true, tiers: [kapali] })).toBe(true);
    expect(misafirUyarisi({ available: true, rewardEligible: true, tiers: [kademe(3, 'FREE', { claimable: true })] })).toBe(false);
  });

  it('düğüm durumu: claimed > claimable > premiumLocked > locked', () => {
    expect(dugumDurumu(kademe(1, 'FREE', { claimed: true, claimable: true }), false)).toBe('claimed');
    expect(dugumDurumu(kademe(1, 'FREE', { claimable: true }), false)).toBe('claimable');
    expect(dugumDurumu(kademe(1, 'PREMIUM'), false)).toBe('premiumLocked');
    expect(dugumDurumu(kademe(1, 'PREMIUM'), true)).toBe('locked');
    expect(dugumDurumu(kademe(30, 'FREE'), false)).toBe('locked');
  });

  it('kavşak her 5. kademe (InterchangeCore.step)', () => {
    expect([1, 4, 5, 10, 11, 0].map(kavsakMi)).toEqual([false, false, true, true, false, false]);
  });

  it('sütunlar: maxTier kadar, ödülsüz şerit boş', () => {
    const c = sutunlar([kademe(1, 'FREE'), kademe(1, 'PREMIUM'), kademe(3, 'FREE')], 3);
    expect(c.map(x => [x.tier, !!x.free, !!x.premium])).toEqual([
      [1, true, true],
      [2, false, false],
      [3, true, false],
    ]);
  });

  it('XP çubuğu: oran + EN gruplamalı sayaç; sıfırda ZERO LAW; zirvede MAX', () => {
    expect(xpCubugu(sezon(), ilerleme(), 'NOT YET')).toEqual({ zirve: false, oran: 0.39, sag: '390 / 1,000 HXP' });
    expect(xpCubugu(sezon(), ilerleme({ xpIntoTier: 0 }), 'NOT YET').sag).toBe('NOT YET / 1,000 HXP');
    expect(xpCubugu(sezon(), ilerleme({ tier: 50, xpForNextTier: 0 }), 'NOT YET')).toEqual({ zirve: true, oran: 1, sag: 'MAX' });
  });

  it('HXP kaynakları: sunucu sırası, bilinmeyen metrik ve karanlık arena düşer', () => {
    const kota = [
      { metric: 'LOGIN', xp: 100, dailyCap: 1, used: 1, remaining: 0 },
      { metric: 'FIGHTARENA_BOUT', xp: 25, dailyCap: 10, used: 0, remaining: 10 },
      { metric: 'YENI_METRIK', xp: 5, dailyCap: 5, used: 0, remaining: 5 },
      { metric: 'TRADE_COMPLETE', xp: 40, dailyCap: 25, used: 3, remaining: 22 },
    ];
    expect(hxpKaynaklari(kota, false).map(k => [k.kota.metric, k.dolu])).toEqual([
      ['LOGIN', true],
      ['TRADE_COMPLETE', false],
    ]);
    expect(hxpKaynaklari(kota, true).map(k => k.kota.metric)).toEqual(['LOGIN', 'FIGHTARENA_BOUT', 'TRADE_COMPLETE']);
    expect(hxpKaynaklari(undefined, true)).toEqual([]); // kota yoksa kart HİÇ çizilmez
  });

  it('sıradaki taş: ilk alınmamış ve şeridi açık; ödülsüzse null', () => {
    const tiers = [kademe(1, 'FREE', { claimed: true, deltaGold: 50 }), kademe(1, 'PREMIUM', { deltaGold: 500 }), kademe(2, 'FREE', { deltaGold: 120 })];
    expect(siradakiTas(sezon(), ilerleme({ xp: 1500, premium: false }), tiers)).toEqual({ tas: tiers[2], kalan: 500 });
    expect(siradakiTas(sezon(), ilerleme({ xp: 1500, premium: true }), tiers)?.tas).toBe(tiers[1]);
    expect(siradakiTas(sezon(), ilerleme(), [kademe(3, 'FREE')])).toBeNull();
  });

  it('otoban konumu: oyuncunun kademesi ortada; tier ≤ 1 başta', () => {
    expect(otobanKaydirmasi(1, 82, 300)).toBe(0);
    expect(otobanKaydirmasi(12, 82, 300)).toBe(11 * 82 - (300 - 82) / 2);
    expect(otobanKaydirmasi(2, 82, 400)).toBe(0); // negatif kayma yok
  });

  it('arşiv tekil/çoğul ayrı anahtar', () => {
    expect(arsivBekleyen(1, '1 reward still waiting', '%d rewards still waiting')).toBe('1 reward still waiting');
    expect(arsivBekleyen(3, '1 reward still waiting', '%d rewards still waiting')).toBe('3 rewards still waiting');
  });
});

describe('kutlama — ilk görüş sessiz tohum', () => {
  it('kademe: tohum · yükseliş · sezon sıfırı · aynı', () => {
    expect(kademeKarari(null, 12)).toEqual({ kutla: false, kaydet: 12 });
    expect(kademeKarari(11, 12)).toEqual({ kutla: true, kaydet: 12 });
    expect(kademeKarari(40, 1)).toEqual({ kutla: false, kaydet: 1 });
    expect(kademeKarari(12, 12)).toEqual({ kutla: false });
  });
  it('premium: yalnız false→true', () => {
    expect(premiumKarari(null, true)).toEqual({ kutla: false, kaydet: true });
    expect(premiumKarari(false, true)).toEqual({ kutla: true, kaydet: true });
    expect(premiumKarari(true, false)).toEqual({ kutla: false, kaydet: false });
    expect(premiumKarari(true, true)).toEqual({ kutla: false });
  });
  it('VIP: her okumada yazılır, yalnız gerçek artışta kutlanır', () => {
    expect(vipKarari(null, 2)).toEqual({ kutla: false, kaydet: 2 });
    expect(vipKarari(2, 3)).toEqual({ kutla: true, kaydet: 3 });
    expect(vipKarari(3, 3)).toEqual({ kutla: false, kaydet: 3 });
    expect(vipKarari(3, 0)).toEqual({ kutla: false });
    expect(vipKarari(3, undefined)).toEqual({ kutla: false });
  });
});

describe('takvim — LiveEventCalendarView', () => {
  const t = (k: string, v: string, ...d: Array<string | number>) => bicimle(v, ...d) + `|${k}`;
  it('tip → rol + ikon (EventVisual)', () => {
    expect(etkinlikGorunumu('LFA_TOURNAMENT')).toEqual({ rol: 'vurgu', ikon: 'bolt.fill' });
    expect(etkinlikGorunumu('COMMUNITY_GOAL')).toEqual({ rol: 'kazanc', ikon: 'person.3.fill' });
    expect(etkinlikGorunumu('BILINMEYEN')).toEqual({ rol: 'amber', ikon: 'star.fill' });
  });
  it('durum hapı', () => {
    expect(durumHapi('ACTIVE').metin).toBe('LIVE');
    expect(durumHapi('SCHEDULED').metin).toBe('SOON');
    expect(durumHapi('ENDED').metin).toBe('ENDED');
  });
  it('katılım çipi: sıfır puan basılmaz', () => {
    expect(katilimCipi({ hasScore: true, score: 0 })).toBe('ENTERED');
    expect(katilimCipi({ hasScore: true, score: 1250 })).toBe('ENTERED · 1.2K pts');
    expect(katilimCipi({ hasScore: false, score: 99 })).toBe('ENTERED');
  });
  it('geri sayım: tek kalıp anahtarı; bitmişte tarih', () => {
    const e = { startsAt: '2026-10-01T10:00:00.000Z', endsAt: '2026-10-03T18:00:00.000Z' };
    expect(geriSayim({ ...e, status: 'ACTIVE' }, t, 'en', T0)).toBe('Ends in 2d 6h|events.cal.endsIn');
    expect(geriSayim({ ...e, status: 'SCHEDULED', startsAt: '2026-10-01T14:30:00.000Z' }, t, 'en', T0)).toBe('Starts in 2h 30m|events.cal.startsIn');
    expect(geriSayim({ ...e, status: 'ACTIVE', endsAt: '2026-10-01T11:00:00.000Z' }, t, 'en', T0)).toBe('Ends now|events.cal.endsNow');
    expect(geriSayim({ ...e, status: 'ENDED', endsAt: '2026-09-06T10:00:00.000Z' }, t, 'en', T0)).toBe('Ended Sep 6|events.cal.endedOn');
    expect(geriSayim({ ...e, status: 'ENDED', endsAt: '?' }, t, 'en', T0)).toBe('Ended|events.cal.ended');
  });
  it('koşan yok = now ve soon boş (RECENT dolu olsa da)', () => {
    expect(kosanYok({ available: true, now: [], soon: [], past: [{} as never] })).toBe(true);
    expect(kosanYok({ available: true })).toBe(true);
    expect(kosanYok({ available: true, now: [{} as never] })).toBe(false);
  });
});

describe('vip — VIPStatusView', () => {
  it('motif → çerçeve', () => {
    expect(['paragon', 'ancient', 'primal', undefined, 'x'].map(m => cerceveKademesi(m))).toEqual([
      'paragon',
      'ancient',
      'primalAncient',
      'standard',
      'standard',
    ]);
  });
  it('basamak: altı kazanıldı · eşit burada · üstü kilitli', () => {
    expect([1, 2, 3].map(tier => basamakDurumu({ tier }, 2))).toEqual(['kazanildi', 'burada', 'kilitli']);
  });
  it('merdiven oranı kırpılır; sıfır payda 1', () => {
    expect(merdivenOrani({ pointsIntoTier: 2500, pointsForNextTier: 5000 })).toBe(0.5);
    expect(merdivenOrani({ pointsIntoTier: 9000, pointsForNextTier: 5000 })).toBe(1);
    expect(merdivenOrani({})).toBe(0);
  });
  it('merdiven yalnız tiers doluysa; ödeneksiz basamak susar', () => {
    expect(merdivenVar({ available: true })).toBe(false);
    expect(merdivenVar({ available: true, tiers: [] })).toBe(false);
    expect(merdivenVar({ available: true, tiers: [{ tier: 0, name: 'Standard', minPoints: 0 }] })).toBe(true);
    expect([undefined, 0, 500].map(odenekVar)).toEqual([false, false, true]);
  });
});

describe('detay — WS canlı sıralama karesi', () => {
  // `detay.ts` sağlayıcı kancasını içe aktarır; kare süzgeci saf olduğundan doğrudan ölçülür.
  const { canliKare } = require('../detay');
  const kare = (code: string) => ({
    type: 'liveEvent:leaderboard',
    payload: {
      code,
      entries: [
        { rank: 1, userId: 'u1', name: 'Racer', avatarUrl: null, score: 1200 },
        { rank: 2, userId: 'ben', name: 'Ben', avatarUrl: 'https://x/a.png', score: 900 },
      ],
    },
  });
  it('kendi etkinliğini süzer; isMe kendi uid ile işaretlenir; me türetilir', () => {
    expect(canliKare(kare('lfa-cup'), 'lfa-cup', 'ben')).toEqual({
      entries: [
        { rank: 1, userId: 'u1', name: 'Racer', avatarUrl: undefined, score: 1200, isMe: false },
        { rank: 2, userId: 'ben', name: 'Ben', avatarUrl: 'https://x/a.png', score: 900, isMe: true },
      ],
      me: { rank: 2, score: 900 },
    });
    expect(canliKare(kare('baska'), 'lfa-cup', 'ben')).toBeNull();
    expect(canliKare({ type: 'leaderboard:update', payload: {} }, 'lfa-cup', 'ben')).toBeNull();
    expect(canliKare({ type: 'liveEvent:leaderboard', payload: { code: 'lfa-cup', entries: [{ rank: 1 }] } }, 'lfa-cup', 'ben')).toBeNull();
    expect(canliKare(kare('lfa-cup'), 'lfa-cup', undefined)?.me).toBeUndefined();
  });
});
