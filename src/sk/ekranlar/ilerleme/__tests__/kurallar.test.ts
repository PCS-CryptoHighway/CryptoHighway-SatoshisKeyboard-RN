/**
 * A-18 · saf kurallar — iOS karşılıklarının davranışı (DurustSeri · DayClock ·
 * ZeroLaw · StreakTier · oran/çarpan/tutar biçimleri). Saat parametreyle gelir.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import {
  DayClock,
  DurustSeri,
  SERI_ESIKLERI,
  ZeroLaw,
  aktiflikFazi,
  carpanMetni,
  girisGunu,
  gunAdi,
  isoCoz,
  kadans,
  kalanSaniye,
  katilimMetni,
  oranMetni,
  rekoraKalan,
  saat,
  seriKademesi,
  tamTutar,
  yarinOdulu,
  DROP_KADEMELERI,
} from '../kurallar';

const T = (iso: string) => new Date(iso);

describe('DayClock — gün 00:00 UTC kapanır', () => {
  it('sonraki kesim ve kalan süre', () => {
    const simdi = T('2026-10-01T22:59:30Z');
    expect(DayClock.nextResetUTC(simdi).toISOString()).toBe('2026-10-02T00:00:00.000Z');
    expect(DayClock.countdownText(simdi)).toBe('01:00:30');
    expect(DayClock.isFinalHour(simdi)).toBe(false);
    expect(DayClock.isFinalHour(T('2026-10-01T23:00:00Z'))).toBe(true);
  });
  it('UTC gün farkı — Türkiye 02:00 (UTC dün) vakası seri KAYBETTİRMEZ', () => {
    // 02:00 TRT = 23:00 UTC dün. Ertesi sabah 10:00 TRT'de açan oyuncu.
    const oynadi = T('2026-09-30T23:00:00Z');
    const acti = T('2026-10-01T07:00:00Z');
    expect(DayClock.utcDayDifference(oynadi, acti)).toBe(1); // "Play today", "Active today" DEĞİL
    expect(aktiflikFazi(oynadi.toISOString(), acti).anahtar).toBe('streak.phase.playToday');
  });
  it('kadans: uzak reset dakikada bir, eşik atlanmaz, bilinmeyen = acele', () => {
    expect(kadans(null)).toBe(1);
    expect(kadans(7200)).toBe(60);
    expect(kadans(3630)).toBe(30); // 3600 eşiğini 60 sn geç görmez
    expect(kadans(600)).toBe(10);
    expect(kadans(305)).toBe(5);
    expect(kadans(120)).toBe(1);
    expect(kadans(0)).toBe(60);
  });
  it('saat biçimi 24 saati aşabilir; kalan saniye ISO\'dan', () => {
    expect(saat(71 * 3600 + 59 * 60 + 59)).toBe('71:59:59');
    expect(saat(-5)).toBe('00:00:00');
    expect(kalanSaniye('2026-10-02T00:00:00.000Z', T('2026-10-01T23:59:00Z'))).toBe(60);
    expect(kalanSaniye('bozuk', T('2026-10-01T00:00:00Z'))).toBeNull();
  });
  it('ISO: kesirli ve kesirsiz; çözülemezse null', () => {
    expect(isoCoz('2026-10-01T00:00:00Z')?.toISOString()).toBe('2026-10-01T00:00:00.000Z');
    expect(isoCoz('2026-10-01T00:00:00.123Z')?.getUTCMilliseconds()).toBe(123);
    expect(isoCoz(undefined)).toBeNull();
    expect(isoCoz('dün')).toBeNull();
  });
});

describe('DurustSeri — kırık seri sayı göstermez', () => {
  const simdi = T('2026-10-03T12:00:00Z');
  it('iki UTC günü sessizlik = kırık → 0 (sayaç bayat olsa da)', () => {
    expect(DurustSeri.gosterilecek(1, '2026-10-01T10:00:00Z', simdi)).toBe(0);
    expect(DurustSeri.kirikMi('2026-10-01T10:00:00Z', simdi)).toBe(true);
  });
  it('dün aktif = sayaç aynen', () => {
    expect(DurustSeri.gosterilecek(9, '2026-10-02T23:59:00Z', simdi)).toBe(9);
  });
  it('tarih YOKSA kırık demez (bilinmeyeni kırık saymak da uydurma)', () => {
    expect(DurustSeri.gosterilecek(4, null, simdi)).toBe(4);
    expect(DurustSeri.gosterilecek(-3, null, simdi)).toBe(0);
  });
  it('faz: tarih yok → DAY ONE dili; 0 gün aktif; 2+ kırık', () => {
    expect(aktiflikFazi(null, simdi)).toEqual({ anahtar: 'streak.phase.dayOne', renk: 'soluk', kirik: false });
    expect(aktiflikFazi('2026-10-03T00:00:01Z', simdi).anahtar).toBe('streak.phase.activeToday');
    expect(aktiflikFazi('2026-10-01T23:59:59Z', simdi)).toEqual({ anahtar: 'streak.phase.broken', renk: 'zarar', kirik: true });
  });
});

describe('ZeroLaw — efor sayaçlarında 0 glifi yok', () => {
  it('kelimeler ve hedef biçimi', () => {
    expect(ZeroLaw.days(0)).toBe('DAY ONE');
    expect(ZeroLaw.count(0)).toBe('NOT YET');
    expect(ZeroLaw.count(7)).toBe('7');
    expect(ZeroLaw.record(0)).toBe('UNMARKED');
    expect(ZeroLaw.measure(0)).toBe('UNMEASURED');
    expect(ZeroLaw.measure(29.5)).toBe('30'); // gösterim: Swift `.rounded()`
    expect(ZeroLaw.toTarget(42)).toBe('TO 42');
    expect(ZeroLaw.isWord('NOT YET')).toBe(true);
    expect(ZeroLaw.isWord('12')).toBe(false);
  });
});

describe('StreakTier — kanonik merdiven', () => {
  it('eşikler ve kademeler (Reader 2026-05-05 spec)', () => {
    expect(SERI_ESIKLERI).toEqual([7, 30, 90, 365, 730, 1280]);
    expect([0, 6, 7, 29, 30, 89, 90, 364, 365, 729, 730, 1279, 1280].map(seriKademesi)).toEqual([
      7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1,
    ]);
  });
  it('giriş günü merdivenden türer; giriş rozeti Gün 1', () => {
    expect([7, 6, 5, 4, 3, 2, 1].map(k => girisGunu(k as 1))).toEqual([1, 7, 30, 90, 365, 730, 1280]);
  });
});

describe('Streak Hub kararları', () => {
  it('yarının ödülü: uygun değil/bilinmiyor → VAAT YOK', () => {
    expect(yarinOdulu(5, false, undefined)).toEqual({ tur: 'bekliyor', anahtar: 'streak.reward.pending' });
    expect(yarinOdulu(5, false, false).tur).toBe('bekliyor');
    expect(yarinOdulu(5, false, true)).toEqual({ tur: 'vaat', anahtar: 'streak.reward.tomorrow', k: 6 });
    expect(yarinOdulu(5, true, true)).toEqual({ tur: 'vaat', anahtar: 'streak.reward.restart', k: 1 });
  });
  it('TO RECORD: rekor yok · rekordasın · kırıkta longest+1', () => {
    expect(rekoraKalan(0, 0)).toBe('NOT YET');
    expect(rekoraKalan(10, 10)).toBe('10');
    expect(rekoraKalan(10, 12)).toBe('12');
    expect(rekoraKalan(10, 0)).toBe('11');
    expect(rekoraKalan(10, 4)).toBe('7');
  });
  it('drop oranı TAM basılır — aynı oran iki ekranda iki sayı olamaz', () => {
    expect(DROP_KADEMELERI.map(k => oranMetni(k.oran, 'en'))).toEqual(['0.00009%', '0.0009%', '0.0099%', '0.0999%', '1.0%']);
    expect(oranMetni(150, 'en')).toBe('150%');
    expect(oranMetni(2950, 'en')).toBe('2.9K%'); // floor geçidi, half-up "3.0K" değil
    expect(oranMetni(2_000_000, 'en')).toBe('1M%');
    expect(oranMetni(0.000001, 'en')).toBe('<0.00001%');
    // TR (KARAR 52 i): aynı rakam, virgül ve önde %.
    expect(DROP_KADEMELERI.map(k => oranMetni(k.oran, 'tr'))).toEqual(['%0,00009', '%0,0009', '%0,0099', '%0,0999', '%1,0']);
    expect(oranMetni(2950, 'tr')).toBe('%2,9\u00A0B');
    expect(oranMetni(0.000001, 'tr')).toBe('<%0,00001');
  });
});

describe('Daily Challenge biçimleri', () => {
  it('çarpan çarpandır ("0.5x", KARAR 62 c: sonda x, × yok), gereksiz ".0" yok', () => {
    expect(carpanMetni(0.5, 'en')).toBe('0.5x');
    expect(carpanMetni(0.75, 'en')).toBe('0.75x');
    expect(carpanMetni(1.5, 'en')).toBe('1.5x');
    expect(carpanMetni(2, 'en')).toBe('2x');
    expect(carpanMetni(0.5, 'tr')).toBe('0,5x');
    expect(carpanMetni(1.5, 'tr')).toBe('1,5x');
  });
  it('gün adı UTC takviminden; bozuk tarih → null (satır basılmaz)', () => {
    expect(gunAdi('2026-10-01', 'en')).toBe('Thu');
    expect(gunAdi('2026-10-01', 'tr')).toMatch(/^Per/);
    expect(gunAdi('1 Ekim', 'en')).toBeNull();
  });
});

describe('Rewards biçimleri', () => {
  it('tutar ASLA kısaltılmaz, AŞAĞI kırpılır (TrueScale.exactAmount)', () => {
    expect(tamTutar('1500')).toBe('1,500');
    expect(tamTutar('1500.00')).toBe('1,500');
    expect(tamTutar('1234567.899')).toBe('1,234,567.89');
    expect(tamTutar('0.5')).toBe('0.5');
    expect(tamTutar('-1.234')).toBe('-1.24');
    expect(tamTutar('-1.2')).toBe('-1.2');
    expect(tamTutar('')).toBe('0');
    expect(tamTutar(undefined)).toBe('0');
    expect(tamTutar('abc')).toBe('abc');
  });
  it('katılım: kimse yoksa "TO N"; alanlar yoksa boş', () => {
    expect(katilimMetni(500, 0)).toBe('TO 500');
    expect(katilimMetni(500, 12)).toBe('12/500');
    expect(katilimMetni(undefined, 3)).toBe('');
  });
});
