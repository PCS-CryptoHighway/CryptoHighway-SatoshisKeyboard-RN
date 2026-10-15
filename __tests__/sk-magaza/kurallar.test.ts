/**
 * A-16 · mağazanın saf kuralları — iOS `PurchaseScreen.swift` mantığının ikizi.
 */
import {
  KADEMELER,
  abonelikFiyati,
  aktifSeviye,
  denemeBilgisi,
  dinamikRaf,
  donemGun,
  enIyiOran,
  erkenDestekciMi,
  esyaAdi,
  fiyatHazirMi,
  goldPaketAdi,
  h2oAcikMi,
  kademeAktifMi,
  kalanSaniye,
  kisaSayi,
  kurucuGoogleKimligi,
  miktarBicimi,
  miktaraGore,
  paketIcerigi,
  paketIcerikSatiri,
  reforgeSeviyesi,
  saatBicimi,
  sekmeCoz,
  siradakiBasamakMi,
  tarihEtiketi,
  vipIlerleme,
} from '../../src/sk/ekranlar/magaza/kurallar';
import type { PaketKatalogSatiri, TopupSatiri } from '../../src/sk/ekranlar/magaza/sozlesme';

const faz = (micros: string, period: string, fiyat: string, recurrence = 1, cycles = 0) => ({
  billingCycleCount: cycles,
  billingPeriod: period,
  formattedPrice: fiyat,
  priceAmountMicros: micros,
  priceCurrencyCode: 'USD',
  recurrenceMode: recurrence,
});
const teklif = (...fazlar: ReturnType<typeof faz>[]) => ({
  basePlanId: 'b',
  offerTags: [],
  offerToken: 't',
  pricingPhases: { pricingPhaseList: fazlar },
});

describe('sekme', () => {
  it('bilinmeyen sekme abonelik sekmesine düşer (iOS varsayılanı)', () => {
    expect(sekmeCoz('gold')).toBe('gold');
    expect(sekmeCoz('packs')).toBe('packs');
    expect(sekmeCoz('xyz')).toBe('subscriptions');
    expect(sekmeCoz(undefined)).toBe('subscriptions');
  });
});

describe('abonelik kademeleri (iOS SubscriptionProductID + kartlar)', () => {
  it('dört kademe, seviye 1…4, rank 0…3, iOS madde sayıları', () => {
    expect(KADEMELER.map(k => [k.seviye, k.rank, k.metin.ilk.length, k.metin.herAy.length])).toEqual([
      [1, 0, 4, 2],
      [2, 1, 4, 3],
      [3, 2, 4, 4],
      [4, 3, 4, 4],
    ]);
  });
  it('aktif seviye yalnız ACTIVE abonelikten; altı da aktif sayılır; sıradaki tam bir üst', () => {
    expect(aktifSeviye(null)).toBe(0);
    expect(aktifSeviye({ status: 'EXPIRED', subscriptionPlan: { tierLevel: 3 } })).toBe(0);
    const s = aktifSeviye({ status: 'ACTIVE', subscriptionPlan: { tierLevel: 2 } });
    expect(s).toBe(2);
    expect([1, 2, 3, 4].map(n => kademeAktifMi(n, s))).toEqual([true, true, false, false]);
    expect([1, 2, 3, 4].map(n => siradakiBasamakMi(n, s))).toEqual([false, false, true, false]);
    expect([1, 2, 3, 4].map(n => siradakiBasamakMi(n, 0))).toEqual([true, false, false, false]);
  });
  it('erken destekçi = originalTransactionId boş', () => {
    expect(erkenDestekciMi({ originalTransactionId: null })).toBe(true);
    expect(erkenDestekciMi({ originalTransactionId: 'GPA.1' })).toBe(false);
    expect(erkenDestekciMi(null)).toBe(false);
  });
});

describe('Play abonelik fiyatı + deneme (F11.14)', () => {
  const denemeli = {
    displayPrice: 'Free',
    subscriptionOfferDetailsAndroid: [teklif(faz('0', 'P1W', 'Free', 2, 1), faz('4990000', 'P1M', '$4.99'))],
  };
  it('fiyat YİNELENEN fazdan — deneme "Free" kartın fiyatı olmaz', () => {
    expect(abonelikFiyati(denemeli)).toBe('$4.99');
    expect(abonelikFiyati({ displayPrice: '$1.99', subscriptionOfferDetailsAndroid: [] })).toBe('$1.99');
    // fiyat da SATIN ALINACAK (ilk) teklifin fazından
    expect(abonelikFiyati({ displayPrice: 'x', subscriptionOfferDetailsAndroid: [teklif(faz('1', 'P1M', '$2.99')), teklif(faz('1', 'P1M', '$9.99'))] })).toBe('$2.99');
    expect(abonelikFiyati(null)).toBe('');
    expect(abonelikFiyati({ displayPrice: '  ' })).toBe('');
  });
  it('deneme yalnız İLK teklifin ilk fazı ücretsizse; gün Play döneminden', () => {
    expect(denemeBilgisi(denemeli)).toEqual({ gun: 7, sonraFiyat: '$4.99' });
    expect(denemeBilgisi({ subscriptionOfferDetailsAndroid: [teklif(faz('0', 'P3D', 'Free', 2, 2), faz('990000', 'P1M', '$0.99'))] })).toEqual({ gun: 6, sonraFiyat: '$0.99' });
    // ikinci teklifte deneme var ama satın alınan İLK teklif → vaat yok
    expect(
      denemeBilgisi({
        subscriptionOfferDetailsAndroid: [teklif(faz('4990000', 'P1M', '$4.99')), teklif(faz('0', 'P1W', 'Free', 2, 1), faz('990000', 'P1M', '$0.99'))],
      }),
    ).toBeNull();
    expect(denemeBilgisi({ subscriptionOfferDetailsAndroid: [teklif(faz('0', 'PXYZ', 'Free', 2, 1), faz('1', 'P1M', '$1'))] })).toBeNull();
    expect(denemeBilgisi(null)).toBeNull();
  });
  it('ISO süre → gün (iOS birimleri: hafta 7, ay 30, yıl 365); tanınmayan null', () => {
    expect([donemGun('P7D'), donemGun('P1W'), donemGun('P1M'), donemGun('P1Y'), donemGun('P2W3D')]).toEqual([7, 7, 30, 365, 17]);
    expect([donemGun(''), donemGun('P'), donemGun('7D'), donemGun(null)]).toEqual([null, null, null, null]);
  });
});

describe('fiyat hazırlığı (iOS isPriceUnready)', () => {
  it('boş ve yer tutucu "—" BASILAMAZ', () => {
    expect([fiyatHazirMi(''), fiyatHazirMi(' — '), fiyatHazirMi('-'), fiyatHazirMi(undefined)]).toEqual([false, false, false, false]);
    expect(fiyatHazirMi('₺34,99')).toBe(true);
  });
});

describe('Gold kademeleri', () => {
  const satir = (id: string, amount: string, g?: string): TopupSatiri => ({ id, currency: 'GOLD', amount, googleProductId: g });
  it('miktara göre sıralı; adlar Pouch/Chest/Vault, fazlası Gold Pack N', () => {
    expect(miktaraGore([satir('c', '25000'), satir('a', '1000'), satir('b', '7500')]).map(s => s.id)).toEqual(['a', 'b', 'c']);
    expect([0, 1, 2, 3].map(goldPaketAdi)).toEqual(['Gold Pouch', 'Gold Chest', 'Gold Vault', 'Gold Pack 4']);
  });
  it('reforge çıpası √(2G) ve en_US binlik ayracı', () => {
    expect(reforgeSeviyesi('1000')).toBe(44);
    expect(reforgeSeviyesi(25000)).toBe(223);
    expect(miktarBicimi('25000', 'en')).toBe('25,000');
    expect(miktarBicimi('25000', 'tr')).toBe('25.000');
    expect(miktarBicimi(1875, 'en')).toBe('1,875');
  });
  it('BEST RATE yalnız HER kademenin fiyatı varken ve en az iki kademede', () => {
    const s = [satir('a', '1000', 'g1'), satir('b', '7500', 'g2'), satir('c', '25000', 'g3')];
    const fiyat: Record<string, number> = { g1: 0.99, g2: 4.99, g3: 9.99 };
    expect(enIyiOran(s, g => (g ? fiyat[g] ?? null : null))).toBe('c');
    expect(enIyiOran(s, g => (g === 'g3' ? null : g ? fiyat[g] : null))).toBeNull();
    expect(enIyiOran([s[0]], () => 1)).toBeNull();
  });
});

describe('H2O kapısı (Server purchase.service.ts:395 ile aynı)', () => {
  it('iki bayrak da AÇIK olmalı; biri okunamadıysa KAPALI', () => {
    expect(h2oAcikMi({ semsiye: true, modul: true })).toBe(true);
    expect(h2oAcikMi({ semsiye: true, modul: false })).toBe(false);
    expect(h2oAcikMi({ semsiye: false, modul: true })).toBe(false);
    expect(h2oAcikMi({ semsiye: null, modul: true })).toBe(false);
    expect(h2oAcikMi({ semsiye: true, modul: null })).toBe(false);
    expect(h2oAcikMi(undefined)).toBe(false);
  });
});

describe('paketler', () => {
  const p = (key: string, g = `g.${key}`): PaketKatalogSatiri => ({
    key, appleProductId: `a.${key}`, googleProductId: g, name: key, description: null, gold: 0, itemsJson: [], founderWindowHours: null, owned: false,
  });
  it('dinamik raf kurucu + başlangıcı ve Google kimliği olmayanı çizmez', () => {
    expect(dinamikRaf([p('genesis_founder'), p('starter_499'), p('starter_099'), p('pass', '')]).map(x => x.key)).toEqual(['starter_099']);
  });
  it('kurucunun Google ürünü katalogdan key ile', () => {
    expect(kurucuGoogleKimligi('genesis_founder', [p('genesis_founder', 'g.f')])).toBe('g.f');
    expect(kurucuGoogleKimligi('genesis_founder', [])).toBeNull();
    expect(kurucuGoogleKimligi(undefined, [p('genesis_founder')])).toBeNull();
  });
  it('içerik satırı: Gold + eşyalar; bozuk satır atlanır; erişim paketinde boş', () => {
    expect(
      paketIcerigi([{ itemCode: 'A', quantity: 3, name: 'Alpha' }, { nope: 1 }, { itemCode: 'B' }, { itemCode: 'C', name: ' ' }]),
    ).toEqual([
      { itemCode: 'A', quantity: 3, name: 'Alpha' },
      { itemCode: 'B', quantity: 1, name: null },
      { itemCode: 'C', quantity: 1, name: null },
    ]);
    expect(paketIcerigi(null)).toEqual([]);
    // KARAR 105 · Server 290: ad sunucu kataloğundan (`itemsJson[i].name`).
    const scroll = [{ itemCode: 'REFINEMENT_BOOST_SCROLL', quantity: 3, name: 'Boost Scroll' }];
    expect(paketIcerikSatiri(5000, scroll, 'en')).toBe('5,000 Gold + 3x Boost Scroll');
    expect(paketIcerikSatiri(5000, scroll, 'tr')).toBe('5.000 Gold + 3x Boost Scroll');
    expect(paketIcerikSatiri(0, [{ itemCode: 'ITM_001', quantity: 1, name: 'Chaos Blade' }], 'en')).toBe('Chaos Blade');
    expect(paketIcerikSatiri(0, [], 'en')).toBe('');
    // Ad yoksa (290 öncesi sunucu / katalogda yok) kod OLDUĞU GİBİ — koddan ad üretilmez ("Itm 001" yok).
    expect(esyaAdi({ itemCode: 'ITM_001', name: null })).toBe('ITM_001');
    expect(paketIcerikSatiri(0, [{ itemCode: 'REFINEMENT_COPY_SCROLL', quantity: 2 }], 'en')).toBe('2x REFINEMENT_COPY_SCROLL');
  });
});

describe('Genesis geri sayımı (sunucu saati)', () => {
  it('kalan = son − (serverNow + istemcide geçen); süresizse null', () => {
    const okundu = 1_000_000;
    expect(kalanSaniye('2026-10-01T10:00:00.000Z', '2026-10-01T09:00:00.000Z', okundu, okundu + 60_000)).toBe(3540);
    expect(kalanSaniye('2026-10-01T10:00:00.000Z', '2026-10-01T11:00:00.000Z', okundu, okundu)).toBe(0);
    expect(kalanSaniye(null, '2026-10-01T09:00:00.000Z', 0, 0)).toBeNull();
    expect(kalanSaniye('bozuk', '2026-10-01T09:00:00.000Z', 0, 0)).toBeNull();
  });
  it('iOS TimeWindow.clock: HH:MM:SS, saat birikir', () => {
    expect(saatBicimi(3540)).toBe('00:59:00');
    expect(saatBicimi(72 * 3600 + 5)).toBe('72:00:05');
    expect(saatBicimi(-3)).toBe('00:00:00');
  });
});

describe('VIP + sayı + tarih', () => {
  it('ilerleme 0…1 arası', () => {
    expect(vipIlerleme(50, 200)).toBe(0.25);
    expect(vipIlerleme(500, 200)).toBe(1);
    expect(vipIlerleme(undefined, 0)).toBe(0);
  });
  it('kısa sayı aşağı yuvarlar (iOS floor — kayıp/bakiye küçük görünmez ama şişmez de)', () => {
    expect([kisaSayi(999, 'en'), kisaSayi(1500, 'en'), kisaSayi(22_590, 'en'), kisaSayi(747_394_027_310, 'en')]).toEqual(['999', '1.5K', '22.5K', '747.3B']);
    expect([kisaSayi(1500, 'tr'), kisaSayi(747_394_027_310, 'tr')]).toEqual(['1,5\u00A0B', '747,3\u00A0Mr']);
  });
  it('yenileme açıkken etiket "Renews", kapalıyken "Expires"', () => {
    expect(tarihEtiketi(true)).toBe('subs.renewsOn');
    expect(tarihEtiketi(false)).toBe('subs.expiresOn');
  });
});
