/**
 * A-22 · saf çekirdek: iOS `SeferCekirdegi` / `AvDefteriCekirdegi` / görünüm
 * kuralları birebir. Sayılar Server `sefer.hesap.ts#seferGetirisi` formülünden
 * (tek floor, 100³ bölen) — elle uydurulmadı, aşağıda hesaplanır.
 */
import {
  AV_DEFTERI_AYNASI,
  carpan,
  donusEtiketi,
  hakAcikMi,
  hakAnahtari,
  huntSlotAdi,
  huntSlotRozeti,
  huntSlotSarti,
  huntSlotlari,
  ilkBosSlotSirasi,
  kirilimSunumu,
  kirilimTutarliMi,
  mesafeMetni,
  seferEUygunMu,
  seferRetAnahtari,
  seferAdayGosterilir,
  seferNesneRetAnahtari,
  PARA_BIRIMI_KODLARI,
  tamSayi,
  yolAnahtari,
  YUZ_BOLEN,
} from '../cekirdek';
import type { HuntDurumu, HuntSatiri, SeferKirilimi } from '../tipler';

/** Server formülü: floor(taban × saat × kademe × seri × sıra / 10⁶). */
const sunucuToplami = (k: Omit<SeferKirilimi, 'toplamP1x' | 'kademe'>) =>
  Math.floor((k.temelSaatlikP1x * k.saatSayisi * k.kademeYuz * k.seriYuz * k.siralamaYuz) / YUZ_BOLEN);

const kirilim = (p: Partial<SeferKirilimi> = {}): SeferKirilimi => {
  const taban = { temelSaatlikP1x: 250_000, saatSayisi: 4, kademeYuz: 200, seriYuz: 170, siralamaYuz: 150, ...p };
  return { kademe: 'PARAGON', toplamP1x: sunucuToplami(taban), ...taban, ...p } as SeferKirilimi;
};

describe('sayı (iOS TrueScale.exact)', () => {
  test('gruplu, kesirsiz, aşağı yuvarlar', () => {
    expect(tamSayi(0, 'en')).toBe('0');
    expect(tamSayi(999, 'en')).toBe('999');
    expect(tamSayi(250_000, 'en')).toBe('250,000');
    expect(tamSayi(500_000_000, 'en')).toBe('500,000,000');
    expect(tamSayi(1234.99, 'en')).toBe('1,234');
    expect(tamSayi(250_000, 'tr')).toBe('250.000');
  });

  test('mesafe DİZE: 2^53 üstü yuvarlanmaz; tam sayı değilse ya da Int64 dışıysa basılmaz', () => {
    expect(mesafeMetni('9007199254740993')).toBe('9,007,199,254,740,993'); // 2^53 + 1
    expect(mesafeMetni('9223372036854775807')).toBe('9,223,372,036,854,775,807');
    expect(mesafeMetni('9223372036854775808')).toBeNull();
    expect(mesafeMetni('12.5')).toBeNull();
    expect(mesafeMetni('abc')).toBeNull();
    expect(mesafeMetni(null)).toBeNull();
    expect(mesafeMetni('-1500')).toBe('-1,500');
  });
});

describe('kırılım (iOS SeferKirilimDogrulama)', () => {
  test('sunucunun ürettiği kırılım tutarlı; toplam 1 eksik/fazla → tutarsız, YALNIZ toplam basılır', () => {
    const k = kirilim();
    expect(k.toplamP1x).toBe(5_100_000);
    expect(kirilimTutarliMi(k)).toBe(true);
    expect(kirilimSunumu(k)).toEqual({ tur: 'kirilimla', kirilim: k });
    const yanlis = { ...k, toplamP1x: k.toplamP1x + 1 };
    expect(kirilimTutarliMi(yanlis)).toBe(false);
    expect(kirilimSunumu(yanlis)).toEqual({ tur: 'yalnizToplam', toplamP1x: 5_100_001 });
  });

  test('tavan çarpanlar (500·300·300, 12 sa, 500k) kesin; sıfır/negatif girdi tutarsız', () => {
    const tavan = kirilim({ temelSaatlikP1x: 500_000, saatSayisi: 12, kademeYuz: 500, seriYuz: 300, siralamaYuz: 300 });
    expect(tavan.toplamP1x).toBe(270_000_000);
    expect(kirilimTutarliMi(tavan)).toBe(true);
    expect(kirilimTutarliMi({ ...tavan, seriYuz: 0 })).toBe(false);
    expect(kirilimTutarliMi({ ...tavan, toplamP1x: -1 })).toBe(false);
  });

  test('64 bit taşması iOS gibi tutarsız sayılır', () => {
    const dev = kirilim({ temelSaatlikP1x: 2 ** 40, kademeYuz: 2 ** 12, seriYuz: 2 ** 12 });
    expect(kirilimTutarliMi({ ...dev, toplamP1x: 0 })).toBe(false);
  });

  test('çarpan metni kayan noktasız: 200→2.00x · 170→1.70x · 5→0.05x · 100→1.00x (KARAR 62 c)', () => {
    expect(carpan(200, 'en')).toBe('2.00x');
    expect(carpan(170, 'en')).toBe('1.70x');
    expect(carpan(5, 'en')).toBe('0.05x');
    expect(carpan(100, 'en')).toBe('1.00x');
    expect(carpan(105, 'en')).toBe('1.05x');
    // KARAR 62 c: sonda x, × yok; TR virgül.
    expect(carpan(170, 'tr')).toBe('1,70x');
    expect(carpan(5, 'tr')).toBe('0,05x');
  });
});

describe('dönüş saati (mutlak, geri sayım yok)', () => {
  const simdi = new Date('2026-10-01T09:00:00Z');
  test('aynı gün → yalnız saat', () => {
    expect(donusEtiketi(new Date('2026-10-01T21:40:00Z'), simdi, 'tr-TR', 'UTC')).toBe('21:40');
    expect(donusEtiketi(new Date('2026-10-01T21:40:00Z'), simdi, 'en-US', 'UTC')).toMatch(/^9:40\sPM$/);
  });
  test('başka gün → kısa tarih + saat (12 sa pencere ertesi güne taşar)', () => {
    const e = donusEtiketi(new Date('2026-10-02T03:15:00Z'), simdi, 'tr-TR', 'UTC');
    expect(e).toContain('03:15');
    expect(e).toMatch(/2\.10\.26|02\.10\.26/);
  });
  test('gün sınırı saat dilimine göre: UTC 22:00 İstanbul\'da ertesi gün', () => {
    const s = new Date('2026-10-01T10:00:00Z');
    expect(donusEtiketi(new Date('2026-10-01T22:00:00Z'), s, 'tr-TR', 'UTC')).toBe('22:00');
    expect(donusEtiketi(new Date('2026-10-01T22:00:00Z'), s, 'tr-TR', 'Europe/Istanbul')).toContain('01:00');
    expect(donusEtiketi(new Date('2026-10-01T22:00:00Z'), s, 'tr-TR', 'Europe/Istanbul')).not.toBe('01:00');
  });
});

describe('gönderim kapısı (FAIL-CLOSED)', () => {
  test('yalnız EARNED_ önekli iz uygun; satın alınmış ve bilinmeyen ayrı sebep', () => {
    expect(seferEUygunMu('EARNED_LFA_DROP')).toBe(true);
    expect(seferRetAnahtari('EARNED_LFA_DROP')).toBeNull();
    for (const a of ['PURCHASED_CASH', 'PURCHASED_GOLD', 'GRANT_SUB']) {
      expect(seferEUygunMu(a)).toBe(false);
      expect(seferRetAnahtari(a)).toBe('sefer.reject.bought');
    }
    for (const a of [null, undefined, '', 'UNKNOWN', 'earned_lfa']) {
      expect(seferEUygunMu(a)).toBe(false);
      expect(seferRetAnahtari(a)).toBe('sefer.reject.unknown');
    }
  });
});

test('yol anahtarı: saat SUNUCUDAN, eşleme yalnız ADI bulur', () => {
  expect(yolAnahtari(4)).toBe('sefer.road.YAKIN_YOL');
  expect(yolAnahtari(8)).toBe('sefer.road.UZUN_YOL');
  expect(yolAnahtari(12)).toBe('sefer.road.UZAK_YOL');
});

describe('hunt', () => {
  const satir = (slot: number, hedefKodu: string | null): HuntSatiri => ({
    slot,
    hedefTuru: hedefKodu ? 'ITEM' : null,
    hedefKodu,
    categoryId: null,
    ilkMesafe: hedefKodu ? '1200000' : null,
    ilanTarihi: null,
    menzilBildirildi: false,
    kullanildi: true,
  });
  const d = (p: Partial<HuntDurumu> = {}): HuntDurumu => ({
    slotlar: [],
    slotTavani: 1,
    seriGun: 3,
    muhurluTahta: false,
    bugunZincirVar: true,
    bugunHarcandi: false,
    ...p,
  });

  test('hak: üç hâl de konuşur', () => {
    expect(hakAnahtari(d({ bugunZincirVar: false }))).toBe('hunt.right.none');
    expect(hakAnahtari(d({ bugunHarcandi: true }))).toBe('hunt.right.used');
    expect(hakAnahtari(d())).toBe('hunt.right.ready');
    expect(hakAcikMi(d())).toBe(true);
    expect(hakAcikMi(d({ bugunHarcandi: true }))).toBe(false);
    expect(hakAcikMi(d({ bugunZincirVar: false, bugunHarcandi: false }))).toBe(false);
  });

  test('üç slotun üçü de çizilir; bırakılmış satır (hedefKodu null) BOŞ sayılır', () => {
    const s = huntSlotlari(d({ slotTavani: 2, slotlar: [satir(1, null), satir(2, 'AXE_7')] }));
    expect(s.map(x => [x.sira, x.acik, x.satir?.hedefKodu ?? null])).toEqual([
      [1, true, null],
      [2, true, 'AXE_7'],
      [3, false, null],
    ]);
    expect(ilkBosSlotSirasi(s)).toBe(1);
  });

  test('yönerge yalnız ilk BOŞ ve AÇIK slotta; hiç yoksa null', () => {
    expect(ilkBosSlotSirasi(huntSlotlari(d({ slotTavani: 3, slotlar: [satir(1, 'A')] })))).toBe(2);
    expect(ilkBosSlotSirasi(huntSlotlari(d({ slotTavani: 1, slotlar: [satir(1, 'A')] })))).toBeNull();
  });

  test('rozet yalnız AÇIK slotta (iOS kare dersi); birinci OPEN, ötekiler EARNED', () => {
    const s = huntSlotlari(d({ slotTavani: 2 }));
    expect(s.map(huntSlotRozeti)).toEqual(['hunt.slot.open', 'hunt.slot.earned', null]);
  });

  test('kapalı slotun şartı çekirdeğin aynasından: seri 316 gün · tahta ilk 25', () => {
    expect(huntSlotSarti(2)).toEqual(['hunt.slot.streak.opens', 316]);
    expect(huntSlotSarti(3)).toEqual(['hunt.slot.board.opens', 25]);
    expect(AV_DEFTERI_AYNASI).toEqual({ seriSeviye2Gun: 316, tahtaEsyaSiraTavani: 25, gunlukHakSayisi: 1 });
    expect([1, 2, 3].map(huntSlotAdi)).toEqual(['hunt.slot.base', 'hunt.slot.streak', 'hunt.slot.board']);
  });
});

// Blok 461b ← iOS 55db974d `SeferGonderimKapisi.nesneRetAnahtari` / `adayGosterilir`
// = Server `sefer.hesap.ts#seferNesneRedi` (KARAR 125 d; Blok 410c).
describe('nesne kapısı (tüketilen · teçhizat değil)', () => {
  test('para birimi = Server PARA_BIRIMI_ITEM_KODLARI', () => {
    expect(PARA_BIRIMI_KODLARI).toEqual(['GOLD', 'H2O']);
  });
  test('sıra Server ile aynı: önce tüketilir, sonra teçhizat değil (iOS sınavının satırları)', () => {
    expect(seferNesneRetAnahtari('GOLD', false, 'lfa')).toBe('sefer.reject.spent');
    expect(seferNesneRetAnahtari('H2O', false, null)).toBe('sefer.reject.spent');
    expect(seferNesneRetAnahtari('SCROLL_X', true, 'lfa')).toBe('sefer.reject.spent');
    expect(seferNesneRetAnahtari('SK_SKIN', false, null)).toBe('sefer.reject.notGear');
    expect(seferNesneRetAnahtari('SK_SKIN', false, undefined)).toBe('sefer.reject.notGear');
    expect(seferNesneRetAnahtari('LFA_BLADE', false, 'lfa')).toBeNull();
  });
  test('aday listesi tüketilen ve teçhizat olmayanı göstermez; teçhizat kalır', () => {
    expect(seferAdayGosterilir('GOLD', true, 'lfa')).toBe(false);
    expect(seferAdayGosterilir('SK_SKIN', false, null)).toBe(false);
    expect(seferAdayGosterilir('LFA_BLADE', false, 'lfa')).toBe(true);
  });
});
