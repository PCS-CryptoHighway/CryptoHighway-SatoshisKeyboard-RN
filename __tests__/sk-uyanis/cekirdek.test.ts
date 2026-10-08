/**
 * Uyanış çekirdeği (A-8) — saf kurallar iOS'un sayılarıyla.
 * Beklenen değerler iOS `SKUyanisVuruslari.swift` · `SKUyanisKapiKurali.swift` ·
 * `SKStrikeBicim.swift` (orkestra denetimi 7 yuvarlama tablosu) · Server
 * `onboarding.rules.ts` `SK_BEATS`ten yazıldı; sayı burada SABİT (literal), yani
 * kaynak değişirse test kırmızı yanar.
 */
import {
  VURUSLAR, TABLO, TABLO_SANIYESI, ZAMANLAR, AI_HARF_MS, sira, sonraki, tabloVurusu, teklifeKalanMs,
} from '../../src/sk/uyanis/cekirdek/vuruslar';
import { kapiAcik, hesapDurumu, cikis, varis, YAYINDA } from '../../src/sk/uyanis/cekirdek/kapi';
import {
  kat, yuzde, kaldirac, bps, arcadeSaat, fiyatMetni, yuvarla, pnlRengi, saatMetni, tamSayi, bicimle,
} from '../../src/sk/uyanis/cekirdek/bicim';
import * as UyanisBicim from '../../src/sk/uyanis/cekirdek/bicim';
import { isaretli, metin } from '../../src/sk/para/sanalDolar';
import { yazilan, aiHarfi, glitch, kimlikHarfi } from '../../src/sk/uyanis/cekirdek/yazim';
import {
  katilimla, odemeKati, beslemeDurumu, aiCumleAnahtari, sonrakiBeklemeMs, strikeHatasi, arcadeHatasi, cuzdanHatasi,
} from '../../src/sk/uyanis/cekirdek/kurallar';
import { Zamanlayici } from '../../src/sk/uyanis/cekirdek/zamanlayici';
import { sahteSaat } from '../../tools/jest/sahteSaat';

describe('vuruşlar (iOS SKVurus · Server SK_BEATS)', () => {
  it('13 vuruş, Server sırasıyla birebir', () => {
    expect(VURUSLAR).toEqual([
      'intro', 'prompt', 'waking', 'awake', 'strike-offer', 'strike-live', 'strike-result',
      'leaderboard', 'connect', 'identity', 'arcade-call', 'arcade-locked', 'arcade-result',
    ]);
  });
  it('tablo 12 satır: waking sahne anı değil', () => {
    expect(TABLO).toHaveLength(12);
    expect(TABLO_SANIYESI.waking).toBeNull();
    expect(TABLO_SANIYESI['arcade-result']).toBe(115);
    expect(tabloVurusu(0)).toBe('intro');
    expect(tabloVurusu(4.999)).toBe('prompt');
    expect(tabloVurusu(27)).toBe('strike-result');
    expect(tabloVurusu(200)).toBe('arcade-result');
    expect(tabloVurusu(-1)).toBeNull();
  });
  it('sıra ve sonraki', () => {
    expect(sira('awake')).toBe(3);
    expect(sonraki('intro')).toBe('prompt');
    expect(sonraki('arcade-result')).toBeNull();
  });
  it('adlandırılmış zamanlamalar iOS SKUyanisZamanlari ile aynı', () => {
    expect(ZAMANLAR).toEqual({
      satir1BaslamaMs: 300, satir1BitisMs: 2500, satir2BitisMs: 3700, istemMs: 4000, uyanmaMs: 900,
      aiGecikmesiMs: 1000, teklifAiSonrasiMs: 900, sonuctanTabloyaMs: 1800, tablodanBaglantiyaMs: 5200,
      donusumMs: 900, kimlikMs: 8000,
    });
    expect(AI_HARF_MS).toBe(42);
    expect(teklifeKalanMs(66)).toBe(1000 + 66 * 42 + 900);
  });
});

describe('kapı (h.52 · h.46a)', () => {
  it('YAYINDA iOS ile aynı: kapalı doğar', () => expect(YAYINDA).toBe(false));
  it('karar tablosu', () => {
    const t = (probe: boolean, yayinda: boolean, hesap: any, cihazBitti: boolean) => kapiAcik({ probe, yayinda, hesap, cihazBitti });
    expect(t(true, false, 'bitti', true)).toBe(true);
    expect(t(false, false, 'yok', false)).toBe(false);
    expect(t(false, true, 'bitti', false)).toBe(false);
    expect(t(false, true, 'yok', true)).toBe(true);
    expect(t(false, true, 'basladi', true)).toBe(true);
    expect(t(false, true, 'bilinmiyor', false)).toBe(true);
    expect(t(false, true, 'bilinmiyor', true)).toBe(false);
  });
  it('sunucu cevabı eşlemesi', () => {
    expect(hesapDurumu(undefined)).toBe('bilinmiyor');
    expect(hesapDurumu({ completed: true, lastBeat: 'arcade-result' })).toBe('bitti');
    expect(hesapDurumu({ completed: false, lastBeat: 'awake' })).toBe('basladi');
    expect(hesapDurumu({ completed: false, lastBeat: null })).toBe('yok');
  });
  it('çıkış ve varış', () => {
    expect(cikis(false)).toBe('skTerminal');
    expect(cikis(true)).toBe('secimiKoru');
    expect(varis('skTerminal', true)).toBe('skFunTerminal');
    expect(varis('secimiKoru', true)).toBe('classicTerminal');
    expect(varis('secimiKoru', false)).toBe('skFunTerminal');
  });
});

describe('biçim (iOS SKStrikeBicim — yuvarlama tablosu)', () => {
  // Sanal $ tutarı tek modülden (KARAR 52 R1): eksi ASCII, işaretli sıfır `+`.
  it('işaret YUVARLANMIŞ değerden: -$0.00 doğmaz (EN + TR)', () => {
    expect(metin(-0.004, 'en')).toBe('$0.00');
    expect(metin(-0.005, 'en')).toBe('-$0.01');
    expect(metin(-0.005, 'tr')).toBe('-$0,01');
    expect(isaretli(0.0049, 'en')).toBe('+$0.00');
    expect(isaretli(-0, 'tr')).toBe('+$0,00');
    expect(isaretli(12.345, 'en')).toBe('+$12.35');
    expect(isaretli(-1234.5, 'en')).toBe('-$1,234.50');
    expect(isaretli(-1234.5, 'tr')).toBe('-$1.234,50');
    expect('dolar' in UyanisBicim).toBe(false);
    expect('isaretliDolar' in UyanisBicim).toBe(false);
    expect(yuvarla(-0.004, 2)).toBe(0);
    expect(Object.is(yuvarla(-0.004, 2), -0)).toBe(false);
  });
  it('renk metinle aynı basamaktan', () => {
    expect(pnlRengi(-0.004)).toBe('metin');
    expect(pnlRengi(-0.005)).toBe('zarar');
    expect(pnlRengi(0.01)).toBe('veri');
    expect(pnlRengi(null)).toBe('soluk');
  });
  it('yüzde · kaldıraç · bps · saat · fiyat (KARAR 52 i · 62 · R-K6: dilin kuralıyla)', () => {
    expect(yuzde(0.1234, 'en')).toBe('+0.12%');
    expect(yuzde(0.1234, 'tr')).toBe('+%0,12');
    expect(yuzde(-0.0049, 'en')).toBe('0.00%');
    expect(yuzde(-0.0123, 'en', 3)).toBe('-0.012%'); // eksi ASCII (U+2212 kalktı)
    expect(yuzde(-0.0123, 'tr', 3)).toBe('-%0,012');
    expect(kaldirac(5, 'en')).toBe('5.0x');
    expect(kaldirac(5, 'tr')).toBe('5,0x');
    expect(bps(10, 'en')).toBe('0.1%');
    expect(bps(25, 'en')).toBe('0.25%');
    expect(bps(25, 'tr')).toBe('%0,25');
    expect(bps(100, 'en')).toBe('1%');
    expect(arcadeSaat(12_000)).toBe('0:12');
    expect(arcadeSaat(1)).toBe('0:01');
    expect(arcadeSaat(0)).toBe('0:00');
    expect(arcadeSaat(61_000)).toBe('1:01');
    expect(fiyatMetni(64250.5, 'en')).toBe('$64,250.50');
    expect(fiyatMetni(64250.5, 'tr')).toBe('$64.250,50');
    expect(fiyatMetni(null, 'tr')).toBe('—');
    expect(saatMetni(24, 'tr')).toBe('24');
    expect(saatMetni(1.5, 'en')).toBe('1.5');
    expect(saatMetni(1.5, 'tr')).toBe('1,5');
    expect(tamSayi(12345, 'en')).toBe('12,345');
    expect(tamSayi(12345, 'tr')).toBe('12.345');
    expect(kat(1.85, 'tr')).toBe('1,85x');
    expect(kat(1.85, 'en')).toBe('1.85x');
    expect(bicimle('First strike · %@ BTC · %@', 'Long', '5.0x')).toBe('First strike · Long BTC · 5.0x');
  });
});

describe('yazım (prototip typed · aiChars · GlitchText)', () => {
  it('typed', () => {
    const s = '> Then it went dark.';
    expect(yazilan(s, 2500, 3700, 2500)).toBe('');
    expect(yazilan(s, 2500, 3700, 3700)).toBe(s);
    expect(yazilan(s, 2500, 3700, 3100)).toBe(s.slice(0, Math.floor(0.5 * s.length)));
  });
  it('aiChars: 1 sn bekler, 42 ms/harf', () => {
    expect(aiHarfi(1000, 60)).toBe(0);
    expect(aiHarfi(1042, 60)).toBe(1);
    expect(aiHarfi(99_999, 60)).toBe(60);
    expect(kimlikHarfi(1200 + 38 * 3, 50)).toBe(3);
  });
  it('glitch soldan oturur, 900 ms sonra metnin kendisi', () => {
    expect(glitch('satoshi', 900, 123456)).toBe('satoshi');
    expect(glitch('satoshi', 0, 0)).not.toBe('satoshi');
    expect(glitch('a b', 0, 0)[1]).toBe(' ');
  });
});

describe('küçük kurallar', () => {
  it('arcade ödeme katı (gerçek havuz)', () => {
    expect(odemeKati({ up: 0, down: 0 }, 'up')).toBe(0);
    const h = katilimla({ up: 100, down: 300 }, 'up', 100);
    expect(h).toEqual({ up: 200, down: 300 });
    expect(odemeKati(h, 'up')).toBe(2.5);
  });
  it('besleme üç hâl + AI cümlesi şeritle aynı iddia', () => {
    expect(beslemeDurumu('LIVE', true)).toBe('canli');
    expect(beslemeDurumu('LIVE', false)).toBe('cevrimdisi');
    expect(beslemeDurumu('BEKLIYOR', true)).toBe('baglaniyor');
    expect(aiCumleAnahtari('cevrimdisi')).toBe('uyanis.ai.cevrimdisi');
  });
  it('strike yoklaması saniyede 1, bitişe hizalı', () => {
    expect(sonrakiBeklemeMs(null)).toBe(1000);
    expect(sonrakiBeklemeMs(0)).toBe(1000);
    expect(sonrakiBeklemeMs(400)).toBe(400);
    expect(sonrakiBeklemeMs(14_000)).toBe(1000);
  });
  it('hata sınıflama', () => {
    expect(strikeHatasi({ status: 409, code: 'PRICE_OFFLINE' })).toBe('fiyatYok');
    expect(strikeHatasi({ status: 409, code: 'STRIKE_OPEN' })).toBe('acikStrikeVar');
    expect(strikeHatasi({ status: 404 })).toBe('modulKapali');
    expect(strikeHatasi(undefined)).toBe('ulasilamadi');
    expect(arcadeHatasi({ status: 409, code: 'NO_GOLD' })).toBe('goldYok');
    expect(cuzdanHatasi({ status: 409, code: 'EMAIL_TAKEN' })).toBe('epostaAlinmis');
    expect(cuzdanHatasi({ code: 'auth/credential-already-in-use' })).toBe('kimlikBaskaHesabin');
    expect(cuzdanHatasi({ code: 'SIGN_IN_CANCELLED' })).toBe('iptal');
  });
});

describe('zamanlayıcı (iOS orkestra denetimi 2: tek uyku, nominal süre)', () => {
  it('süre nominal: biriken gecikme yok', () => {
    const s = sahteSaat();
    const z = new Zamanlayici(s);
    const anlar: number[] = [];
    z.sonra(1800, () => anlar.push(s.simdi()));
    z.sonra(5200, () => anlar.push(s.simdi()));
    s.ilerle(10_000);
    expect(anlar).toEqual([1800, 5200]);
  });
  it('duraklat/sürdür: açık kalınan süre HER bitişe eklenir', () => {
    const s = sahteSaat();
    const z = new Zamanlayici(s);
    const anlar: number[] = [];
    z.sonra(1000, () => anlar.push(s.simdi()));
    s.ilerle(400);
    z.duraklat();
    s.ilerle(2000);
    expect(anlar).toEqual([]);
    expect(z.surdur()).toBe(2000);
    s.ilerle(5000);
    expect(anlar).toEqual([3000]);
  });
  it('düşür: bayat iş taşınmaz', () => {
    const s = sahteSaat();
    const z = new Zamanlayici(s);
    const fn = jest.fn();
    z.sonra(100, fn);
    z.dusur();
    s.ilerle(1000);
    expect(fn).not.toHaveBeenCalled();
    expect(z.bekleyenSayisi).toBe(0);
  });
});
