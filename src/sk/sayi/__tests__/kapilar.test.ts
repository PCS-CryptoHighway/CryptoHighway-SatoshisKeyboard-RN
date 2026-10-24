/**
 * TR sayı eki — CANLI şablonlar gerçek biçim kapılarından (RN Blok 109, iOS Blok 106 a97b2142 aynası).
 * Şablon metni değişmez; yazılı ek yalnız EK TÜRÜNÜ söyler, biçim argümanın okunuşuna göre kurulur.
 * Dil seçimi kabuğunki (i18next) — burada TR; EN dokunulmaz.
 */
const mockDil = { language: 'tr' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));

import { dTf } from '../../ekranlar/gunlukDonus/dil';
import { t as iT } from '../../ekranlar/ilerleme/dil';
import { salonT } from '../../ekranlar/salon/dil';
import { tf as seferTf } from '../../ekranlar/sefer/dil';
import { sT } from '../../ekranlar/sezon/dil';

afterEach(() => {
  mockDil.language = 'tr';
});

describe('TR sayı eki — canlı şablonlar kapıdan geçer', () => {
  it('Daily Return CLAIM (daily.claimDay): ek sayıya uyar, büyük harf korunur', () => {
    expect([1, 2, 3, 6, 9, 10, 20, 40].map(n => dTf('daily.claimDay', n))).toEqual([
      "GÜN 1'İ AL", "GÜN 2'Yİ AL", "GÜN 3'Ü AL", "GÜN 6'YI AL", "GÜN 9'U AL", "GÜN 10'U AL", "GÜN 20'Yİ AL", "GÜN 40'I AL",
    ]);
  });
  // RN Blok 126 ← iOS Blok 122: kalan Daily Return şablonları gerçek kapıdan (konumlu `%1$d … %3$d … %2$d` dahil).
  it('Daily Return dürtü + parkur (daily.nudge.momentum · daily.nudge.top · daily.return.trackKept)', () => {
    expect(dTf('daily.nudge.momentum', 3, 50, 4)).toBe("Highway Pass'te Kademe 3'tesin · Kademe 4'e 50 HXP.");
    expect(dTf('daily.nudge.momentum', 6, 50, 7)).toBe("Highway Pass'te Kademe 6'dasın · Kademe 7'ye 50 HXP.");
    expect(dTf('daily.nudge.top', 40)).toBe("Kademe 40'tasın — Highway Pass'in zirvesi.");
    expect(dTf('daily.return.trackKept', 5, 4)).toBe("Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/4'ten devam ediyorsun.");
    expect(dTf('daily.return.trackKept', 5, 30)).toBe("Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/30'dan devam ediyorsun.");
  });
  it('Tally (tally.locked · tally.ceiling · tally.a11y.ceiling): bulunma sertleşir', () => {
    expect(iT('tally.locked', 3)).toBe("3'TE");
    expect(iT('tally.locked', 6)).toBe("6'DA");
    expect(iT('tally.ceiling', 40)).toBe("HAT 40'TA BİTER. SAYIM BİTMEZ.");
    expect(iT('tally.a11y.ceiling', 50)).toBe("hat 50'de biter, sayım bitmez");
  });
  // RN Blok 120 ← iOS Blok 117 3fef903d: TR "M X'in N'i" kesir yapısı toplamı ÖNCE okur; şablon konumlu
  // (`%2$d vuruşun %1$d'ine`), çağrı sırası aynen (cevaplanan, toplam — `DovusSahnesi.tsx`).
  it('Dövüş yenilgisi (fight.bout.answered): toplam önce, ek cevaplanana uyar', () => {
    expect(salonT('fight.bout.answered', 2, 5)).toBe("5 vuruşun 2'sine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.");
    expect(salonT('fight.bout.answered', 6, 9)).toBe("9 vuruşun 6'sına karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.");
    mockDil.language = 'en';
    expect(salonT('fight.bout.answered', 2, 5)).toBe('You answered 2 of 5 strikes. The gate stays open — no slot was burned.');
  });
  it('Streak gün sınırı (streak.dayBoundary): saat okunur', () => {
    expect(iT('streak.dayBoundary', '21:00')).toBe("Gün 21:00'de kapanır");
    expect(iT('streak.dayBoundary', '03:00')).toBe("Gün 03:00'te kapanır");
    expect(iT('streak.dayBoundary.voice', '22:30')).toBe("Streak günü senin saatinle 22:30'da kapanır");
  });
  it('Dojo (dojo.worn.locked): konumlu bulunma', () => {
    expect(salonT('dojo.worn.locked', 1, 5, 2)).toBe("1/5 RELIC · 2'DE AÇILIR");
    expect(salonT('dojo.worn.locked', 1, 5, 4)).toBe("1/5 RELIC · 4'TE AÇILIR");
  });
  it('Sefer pusulası (hunt.compass.board): yönelme', () => {
    expect(seferTf('hunt.compass.board', 10, 3)).toBe("Günlük tablo ilk 10'a eşya öder. Sıran: 3.");
    expect(seferTf('hunt.compass.board', 100, 3)).toBe("Günlük tablo ilk 100'e eşya öder. Sıran: 3.");
  });
  it('HighwayPass (pass.notif.tierUp · highway.earn.usedA11y): yönelme + kesir iyeliği', () => {
    expect(sT('pass.notif.tierUp', 'Tier %d Reached', 6)).toBe("Kademe 6'ya Ulaşıldı");
    expect(sT('pass.notif.tierUp', 'Tier %d Reached', 3)).toBe("Kademe 3'e Ulaşıldı");
    expect(sT('highway.earn.usedA11y', '%1$@: %2$d of %3$d today', 'Arena', 2, 5)).toBe("Arena: bugün 5 hakkın 2'si");
    expect(sT('highway.earn.usedA11y', '%1$@: %2$d of %3$d today', 'Arena', 6, 9)).toBe("Arena: bugün 9 hakkın 6'sı");
  });
  it('EN dokunulmaz', () => {
    mockDil.language = 'en';
    expect(dTf('daily.claimDay', 3)).toBe('CLAIM DAY 3');
    expect(sT('pass.notif.tierUp', 'Tier %d Reached', 6)).toBe('Tier 6 Reached');
  });
});
