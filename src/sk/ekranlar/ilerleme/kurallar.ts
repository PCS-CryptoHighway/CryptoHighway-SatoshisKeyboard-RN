/**
 * İLERLEME — SAF kurallar (A-18). React yok, ağ yok, saat parametreyle gelir.
 *
 * Her blok iOS `origin/sk` @ 4e6228de'deki karşılığının birebir çevirisidir;
 * gerekçeler orada uzun uzun yazılı, burada yalnız ADI ve tek cümlesi durur:
 *   · `DurustSeri`  — kırık seri sayı göstermez (Components/Common/DurustSeri.swift)
 *   · `DayClock`    — gün 00:00 UTC'de kapanır (Utils/DayClock.swift)
 *   · `ZeroLaw`     — efor sayaçlarında 0 glifi yok (Extensions&Enums/ZeroLaw.swift)
 *   · `StreakTier`  — kanonik seri merdiveni (NewComponents/Common/StreakBadge.swift)
 *   · `TimeWindow` + `CountdownCadence` — geri sayım metni ve kadansı
 *   · `TrueScale.exactAmount` — ilan edilen tutar asla kısaltılmaz, AŞAĞI yuvarlanır
 */
import { t } from './dil';
import { SifirYasasi } from '../../sifir/sifir';
import type { GunlukModifier } from './tipler';
import { carpanMetni as sayiCarpanMetni, kisaSayiMetni, sayiMetni, yuzdeEki, type SayiDili } from '../../sayi/sayi';

// ── Tarih ────────────────────────────────────────────────────────────────

/** ISO-8601 (kesirli ya da kesirsiz). Çözülemezse `null` — uydurma tarih yok. */
export const isoCoz = (s: string | null | undefined): Date | null => {
  if (!s) return null;
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? new Date(ms) : null;
};

const GUN_MS = 86_400_000;
const utcGunBasi = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

// ── DayClock ─────────────────────────────────────────────────────────────

export const DayClock = {
  /** Sunucunun gün kesimi: her gün 00:00 UTC (`mission.progress.service.ts › getToday`). */
  nextResetUTC: (now: Date = new Date()): Date => new Date(utcGunBasi(now) + GUN_MS),
  timeUntilReset: (now: Date = new Date()): number =>
    Math.max(0, (DayClock.nextResetUTC(now).getTime() - now.getTime()) / 1000),
  /** "01:15:42" */
  countdownText: (now: Date = new Date()): string => saat(Math.floor(DayClock.timeUntilReset(now))),
  /** Kesime bir saatten az mı kaldı (gerçek ve ölçülebilir eşik). */
  isFinalHour: (now: Date = new Date()): boolean => DayClock.timeUntilReset(now) <= 3600,
  /** İki anın kaç UTC günü ayrı olduğu — sunucunun saydığı gibi. */
  utcDayDifference: (past: Date, now: Date = new Date()): number =>
    Math.round((utcGunBasi(now) - utcGunBasi(past)) / GUN_MS),
  /**
   * Kesim anı oyuncunun KENDİ saat diliminde ("03:00"). iOS `jmm` şablonu +
   * cihaz yereli; Intl yoksa saat:dakika elle (yine cihazın saat dilimi).
   */
  localResetClock: (now: Date = new Date()): string => {
    const d = DayClock.nextResetUTC(now);
    try {
      return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    } catch {
      return `${iki(d.getHours())}:${iki(d.getMinutes())}`;
    }
  },
};

const iki = (n: number) => String(n).padStart(2, '0');

/** `TimeWindow.clock` — "71:59:59" (saat 24'ü aşabilir). */
export const saat = (saniye: number): string => {
  const s = Math.max(0, Math.trunc(saniye));
  return `${iki(Math.floor(s / 3600))}:${iki(Math.floor((s % 3600) / 60))}:${iki(s % 60)}`;
};

/** `TimeWindow.secondsRemaining(iso:)`. */
export const kalanSaniye = (iso: string, now: Date = new Date()): number | null => {
  const son = isoCoz(iso);
  return son ? Math.trunc((son.getTime() - now.getTime()) / 1000) : null;
};

/**
 * `CountdownCadence.step` — bir sonraki tike kalan süre (sn). Uzaktaki reset
 * saniyede bir uyandırmaz (PK-teknik-21); eşik atlanmaz; bilinmeyen = acele.
 */
export const kadans = (kalan: number | null): number => {
  if (kalan === null) return 1;
  if (kalan <= 0) return 60;
  if (kalan > 3600) return Math.min(60, Math.max(1, kalan - 3600));
  if (kalan > 300) return Math.min(10, Math.max(1, kalan - 300));
  return 1;
};

// ── DurustSeri ───────────────────────────────────────────────────────────

export const DurustSeri = {
  /** Tarih YOKSA kırık demez — bilinmeyeni kırık saymak da uydurmadır. */
  kirikMi: (sonAktifISO: string | null | undefined, now: Date = new Date()): boolean => {
    const d = isoCoz(sonAktifISO);
    return d ? DayClock.utcDayDifference(d, now) >= 2 : false;
  },
  /** Gösterilecek seri: kırıksa 0, değilse sayacın kendisi. */
  gosterilecek: (sayac: number, sonAktifISO: string | null | undefined, now: Date = new Date()): number =>
    DurustSeri.kirikMi(sonAktifISO, now) ? 0 : Math.max(0, sayac),
};

// ── ZeroLaw ──────────────────────────────────────────────────────────────
// Sözler ve sayaç → metin TEK kaynaktan (`src/sk/sifir`, iOS'tan üretilir; EN/TR).
// Getter'lar kopyalanırken korunur: dil değişince bir sonraki çizim yeni sözü basar.

const SESLER = {
  // AD ≠ ÖLÇÜ (iOS `ZeroLaw.daysVoice`, KARAR 60 + 64 a): sayısız cümlede adın kendisi ("Henüz Daily
  // Streak yok"), sayıyla ölçü ("5 günlük Streak"). Çağıran kendi adını verirse ikisi aynı.
  daysVoice: (v: number, isim?: string): string =>
    v > 0
      ? t('a11y.days.has', v, isim ?? t('a11y.noun.dayStreak.count'))
      : t('a11y.days.zero', isim ?? t('a11y.noun.dayStreak')),
  countVoice: (v: number, isim: string): string =>
    v > 0 ? t('a11y.count.has', v, isim) : t('a11y.count.zero', isim),
  recordVoice: (v: number, isim: string): string =>
    v > 0 ? t('a11y.record.has', isim, v) : t('a11y.record.zero', isim),
  measureVoice: (v: number, isim: string): string =>
    v > 0 ? t('a11y.measure.has', isim, Math.round(v)) : t('a11y.measure.zero', isim),
};

export const ZeroLaw = Object.defineProperties(
  { ...SESLER },
  Object.getOwnPropertyDescriptors(SifirYasasi),
) as typeof SESLER & typeof SifirYasasi;

// ── StreakTier ───────────────────────────────────────────────────────────

/** 1 = efsane … 7 = giriş. */
export type SeriKademesi = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const SERI_KADEMELERI: readonly SeriKademesi[] = [1, 2, 3, 4, 5, 6, 7];

/** KANONİK merdiven (Reader 2026-05-05 spec'i + diskteki yedi rozet). */
export const SERI_ESIKLERI = [7, 30, 90, 365, 730, 1280] as const;

export const seriKademesi = (gun: number): SeriKademesi => {
  if (gun < 7) return 7;
  if (gun < 30) return 6;
  if (gun < 90) return 5;
  if (gun < 365) return 4;
  if (gun < 730) return 3;
  if (gun < 1280) return 2;
  return 1;
};

/** Kademenin giriş günü — eşik YAZILMAZ, merdivenden türer; giriş rozeti Gün 1. */
export const girisGunu = (k: SeriKademesi): number => SERI_ESIKLERI.find(e => seriKademesi(e) === k) ?? 1;

/**
 * Kademe aksanı — iOS `StreakTier.accentColor`. Tema rolü ya da kimlik hex'i
 * (iOS'ta tema dışı olanlar: `brandAmberBright` FBBF24 · `tierPro` A78BFA ·
 * `brandBlue` 60A5FA). Çağıran temadan çözer.
 */
export const KADEME_AKSANI: Record<SeriKademesi, { rol: 'amber' | 'menekse' | 'vurgu' | 'soluk' } | { hex: string }> = {
  1: { rol: 'amber' },
  2: { hex: 'FBBF24' },
  3: { hex: 'A78BFA' },
  4: { rol: 'menekse' },
  5: { hex: '60A5FA' },
  6: { rol: 'vurgu' },
  7: { rol: 'soluk' },
};

// ── Streak Hub kararları ─────────────────────────────────────────────────

export type FazRengi = 'soluk' | 'vurgu' | 'amber' | 'zarar';
export type AktiflikFazi = { anahtar: string; renk: FazRengi; kirik: boolean };

/** iOS `computeActivityPhase` — gün farkı SUNUCUNUN takviminden (K1). */
export const aktiflikFazi = (sonAktifISO: string | null | undefined, now: Date = new Date()): AktiflikFazi => {
  const d = isoCoz(sonAktifISO);
  if (!d) return { anahtar: 'streak.phase.dayOne', renk: 'soluk', kirik: false };
  const gun = DayClock.utcDayDifference(d, now);
  if (gun === 0) return { anahtar: 'streak.phase.activeToday', renk: 'vurgu', kirik: false };
  if (gun === 1) return { anahtar: 'streak.phase.playToday', renk: 'amber', kirik: false };
  return { anahtar: 'streak.phase.broken', renk: 'zarar', kirik: true };
};

/**
 * Yarının ödül satırı. Ödenmeyecek para VAAT EDİLMEZ: karar sunucunun
 * `dailyRewardEligible`ı; alan yoksa (eski sunucu) vaat basılmaz.
 * Formül: ilk zincirin P1X'i = seri × 1000 → K cinsinden = seri. Ekran
 * `k × 1000` P1X'i sanal $ yazar (h.34: `+$10.00`; P1X adı görünmez).
 */
export const yarinOdulu = (
  seri: number,
  kirik: boolean,
  uygun: boolean | undefined,
): { tur: 'vaat'; anahtar: string; k: number } | { tur: 'bekliyor'; anahtar: string } =>
  uygun === true
    ? { tur: 'vaat', anahtar: kirik ? 'streak.reward.restart' : 'streak.reward.tomorrow', k: kirik ? 1 : seri + 1 }
    : { tur: 'bekliyor', anahtar: 'streak.reward.pending' };

/** TO RECORD — kırık seride `longest + 1` (ham sayaç bayattır). */
export const rekoraKalan = (enUzun: number, simdiki: number): string => {
  if (enUzun <= 0) return ZeroLaw.notYet;
  if (simdiki >= enUzun) return ZeroLaw.record(simdiki);
  return String(enUzun - simdiki + 1);
};

// ── Drop merdiveni (sunucunun BASE_DROP_RATES'i, lfa.config.ts ile birebir) ──

export type DropKademesi = { ad: string; oran: number; renk: { hex: string } | { rol: 'vurgu' }; sira: number };

/** iOS `dropTiers` — renkler iOS `Color.swift` (tierPrimal · dropAncientKor · brandGold · madalyaGumus · dropBasicGri). */
export const DROP_KADEMELERI: readonly DropKademesi[] = [
  { ad: 'Primal', oran: 0.00009, renk: { hex: 'EF4444' }, sira: 0 },
  { ad: 'Ancient', oran: 0.0009, renk: { hex: 'F97316' }, sira: 1 },
  { ad: 'Paragon', oran: 0.0099, renk: { hex: 'FFD700' }, sira: 2 },
  { ad: 'Normal', oran: 0.0999, renk: { hex: 'C0C0C0' }, sira: 3 },
  { ad: 'Basic', oran: 1.0, renk: { hex: '808080' }, sira: 4 },
];

/** iOS `formatToShortNumber` (floor geçidi, ≥1000 dalı) — K · M · B · T; TR `1,2 B` (tek kaynak `src/sk/sayi`). */
export const kisaSayi = (v: number, dil: SayiDili): string => (Number.isFinite(v) ? kisaSayiMetni(v, dil) : '0');

/**
 * iOS `formatTierRate` — aynı oran iki ekranda iki sayı olamaz (0.0999 → "0.0999%").
 * Rakamlar iOS'la aynı; ayraç ve `%` yeri oyuncunun dili (KARAR 52 i): TR `%0,0999` · `%1,0`.
 */
export const oranMetni = (v: number, dil: SayiDili): string => {
  const yuzde = (govde: string) => yuzdeEki(govde, dil);
  if (v >= 1_000_000) return yuzde(kisaSayiMetni(1_000_000, dil));
  if (v >= 1_000) return yuzde(kisaSayi(v, dil));
  if (v >= 100) return yuzde(sayiMetni(v, dil, { min: 0, max: 0 }));
  if (v >= 1) return yuzde(sayiMetni(v, dil, { min: 1, max: 1 }));
  // %1 altı TAM yazım: 5 haneye kadar, sondaki gereksiz sıfırlar atılır.
  if (v >= 0.00001) return yuzde(sayiMetni(v, dil, { min: 0, max: 5 }));
  return '<' + yuzde(sayiMetni(0.00001, dil, { min: 0, max: 5 }));
};

// ── Daily Challenge ──────────────────────────────────────────────────────

/**
 * iOS `carpanMetni` (`%g`: 1.5 → "1.5", 2.0 → "2", 0.75 → "0.75") — ÇARPAN,
 * KARAR 62 (c): sonda ASCII `x`, önde `×` yok; ayraç oyuncunun dili: EN `0.5x` · TR `0,5x`.
 */
export const carpanMetni = (v: number, dil: SayiDili): string => sayiCarpanMetni(v, dil, { min: 0, max: 4 });

/**
 * Ekrana basılan modifier adı — iOS `DailyChallengeModifier.gosterilenAd` (tek kapı,
 * `sunucu_tr_alani_guard` D2/D3): TR'de sunucunun `tr.title`ı, yoksa kanonik ad.
 */
export const gosterilenAd = (m: GunlukModifier, dil: 'en' | 'tr'): string => (dil === 'tr' ? m.tr?.title ?? m.title : m.title);

/** Ekrana basılan gövde — iOS `gosterilenAciklama`: TR'de `tr` yoksa İngilizce gövdeye DÜŞMEZ, "—". */
export const gosterilenAciklama = (m: GunlukModifier, dil: 'en' | 'tr'): string =>
  dil === 'tr' ? m.tr?.description ?? '—' : m.description;

/** Modifier → glif (iOS `iconForModifier`; id literali yalnız burada). */
export const modifierGlifi = (id: string): string => {
  switch (id) {
    case 'FIRE_ONLY': return 'flame.fill';
    case 'NO_DASH': return 'hand.tap.fill';
    case 'BOSS_RUSH': return 'scope';
    case 'DOUBLE_SPEED': return 'bolt.fill';
    case 'TIMED_FRENZY': return 'stopwatch.fill';
    case 'PRECISION': return 'target';
    case 'STREAK_DAY': return 'calendar.badge.checkmark';
    default: return 'sparkles';
  }
};

/** İlerleme kesri — hedef 0 ise 0. */
export const ilerlemeKesri = (simdiki: number, hedef: number): number =>
  hedef > 0 ? Math.min(1, simdiki / hedef) : 0;

/**
 * Haftalık ray gün adı — sunucunun günü UTC (`YYYY-MM-DD`), dil UYGULAMA
 * dili. Çözülemezse `null` → satır hiç basılmaz (uydurma gün yok).
 */
export const gunAdi = (isoGun: string, dil: 'en' | 'tr'): string | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoGun);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  try {
    const s = d.toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'short', timeZone: 'UTC' });
    return s ? s : null;
  } catch {
    return null;
  }
};

/** THE ROAD tarihi — sunucunun takviminde (UTC), uygulama dilinde orta biçim. */
export const yolTarihi = (d: Date, dil: 'en' | 'tr'): string | null => {
  try {
    return d.toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return null;
  }
};

// ── Rewards ──────────────────────────────────────────────────────────────

/**
 * `TrueScale.exactAmount(String?)` — ilan edilen tutar ASLA kısaltılmaz;
 * en fazla 2 ondalık, AŞAĞI kırpılır, binlik ayıracı ",". Ondalık metin
 * float'a çevrilmez (1.500 P1X "2K" olmaz). Çözülemezse ham metin.
 */
export const tamTutar = (ham: string | null | undefined): string => {
  const s = (ham ?? '').trim();
  if (!s) return '0';
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) return s;
  const [, isaret, tam, kesir = ''] = m;
  let tamKisim = tam.replace(/^0+(?=\d)/, '');
  let kes = kesir.slice(0, 2).replace(/0+$/, '');
  // Negatifte floor = daha küçük: atılan basamak varsa bir birim aşağı.
  if (isaret && /[1-9]/.test(kesir.slice(2))) {
    const sent = BigInt(tamKisim + kesir.slice(0, 2).padEnd(2, '0')) + 1n;
    const st = sent.toString().padStart(3, '0');
    tamKisim = st.slice(0, -2).replace(/^0+(?=\d)/, '');
    kes = st.slice(-2).replace(/0+$/, '');
  }
  const gruplu = tamKisim.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sonuc = kes ? `${gruplu}.${kes}` : gruplu;
  return isaret && sonuc !== '0' ? `-${sonuc}` : sonuc;
};

/** Katılımcı sayacı — kimse yoksa "0/500" değil hedefe bakan biçim. */
export const katilimMetni = (enFazla: number | null | undefined, simdiki: number | null | undefined): string => {
  if (enFazla == null || simdiki == null) return '';
  return simdiki > 0 ? `${simdiki}/${enFazla}` : ZeroLaw.toTarget(enFazla);
};

export const kampanyaGlifi = (tur: string): string => {
  switch (tur) {
    case 'NEW_USER_DAILY': return 'calendar.badge.clock';
    case 'FIRST_N_USERS': return 'person.3.fill';
    default: return 'gift.fill';
  }
};
