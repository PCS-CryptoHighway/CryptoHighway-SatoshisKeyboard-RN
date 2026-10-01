/**
 * KAYIT SALONU (THE RECORD HALL) — SAF çekirdek (A-17; iOS
 * `Components/RecordHall/RecordHallReading.swift` + `RecordHallKaynak.swift`).
 *
 * ═══ NİYE SAF (iOS gerekçesi) ════════════════════════════════════════════
 * React yok, ağ yok, depo yok, `Date.now()` yok: "şimdi" bir GİRDİDİR. Aynı
 * satırlar iki cihazda aynı deseni, aynı mührü verir. LESSON TAKEN mührü
 * hiçbir yere YAZILMAZ — kapanmış satırların saf fonksiyonudur; geri
 * alınamazlığı bir söz değil bir YAPIDIR (fonksiyon yalnız atamadan sonraki
 * İLK uyan pencereye bakar, sonraki bir düşüş mührü değiştiremez).
 *
 * ═══ YAPISAL YASAKLAR (olmayan alan yanlışlıkla doldurulamaz) ════════════
 *   · ÖDÜL YOK — tiplerde puan/çarpan/P1X/rozet alanı yoktur.
 *   · MAĞAZAYA YOL YOK — URL, rota, ürün kimliği yoktur.
 *   · HEDEF ÜRETİLMEZ — ikinci geçişin hedefi sunucunundur; yoksa "bilinmiyor".
 *   · `LINE TOO CLOSE` deseni YOK — "sıradan gürültü" bandı için yayınlanmış
 *     bir sayı bulunmadı (iOS JSON `desenler/dar-cizgi`); okuma kuralı olmayan
 *     desen bir vaka olarak doğamaz.
 *
 * ═══ ÇEVİRİ BİR İDDİADIR (iOS `RecordHallKaynak`) ═══════════════════════
 * Sunucunun fiyat/tarih alanları DİZEDİR. Zorunlu alan (açılış · kapanış ·
 * giriş fiyatı) çözülemezse SATIR DÜŞER ve düşenler SAYILIR (`atlanan`) —
 * sessizce kaybolan satır, olmayan satırla aynı şekle sahiptir.
 * Fiyat `number`a UĞRAMAZ: iOS `Decimal` taşır ve `NSDecimalNumber.stringValue`
 * ile TAM basar ("1,2K" yok, yuvarlama yok); burada da kanonik ondalık DİZE.
 */

// ── ① Ondalık ve tarih (iOS `RecordHallKaynak.fiyat` / `.tarih`) ─────────

/** iOS `Decimal`in üs aralığı (mantissa × 10^üs, üs ∈ [-128, 127]). */
const DECIMAL_US_ALT = -128;
const DECIMAL_US_UST = 127;

/**
 * iOS `Decimal(string: ham, locale: en_US_POSIX)` → `NSDecimalNumber(decimal:).stringValue`.
 *
 * Tarama iOS'unki gibi ÖNEKTEN yapılır (Foundation `Scanner.scanDecimal`):
 * baştaki boşluk atlanır; işaret · rakam · nokta · rakam · isteğe bağlı üs.
 * Hiç rakam yoksa `null` — SIFIR DÖNMEZ: sıfır bir fiyattır, "bilinmiyor" değil.
 * Çıktı kanonik: baştaki/sondaki gereksiz sıfır yok, üs yazımı yok, gruplama yok
 * ("54000.00" → "54000" · "1e-7" → "0.0000001" · "-0" → "0").
 */
export const ondalikOku = (ham: unknown): string | null => {
  if (typeof ham !== 'string' || ham === '') return null;
  const m = /^\s*([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?/.exec(ham);
  if (!m) return null;
  const tam = m[2] ?? '';
  const kesir = m[3] ?? '';
  if (tam.length + kesir.length === 0) return null;
  let us = (m[4] ? Number(m[4]) : 0) - kesir.length;
  let rakam = (tam + kesir).replace(/^0+/, '');
  if (rakam === '') return '0';
  const sondaki = /0+$/.exec(rakam);
  if (sondaki) {
    us += sondaki[0].length;
    rakam = rakam.slice(0, rakam.length - sondaki[0].length);
  }
  // `Decimal`in taşıyamadığı üs bir fiyat değildir — uydurma sayı basılmaz.
  if (us < DECIMAL_US_ALT || us > DECIMAL_US_UST) return null;
  let govde: string;
  if (us >= 0) {
    govde = rakam + '0'.repeat(us);
  } else {
    const nokta = rakam.length + us;
    govde = nokta > 0 ? `${rakam.slice(0, nokta)}.${rakam.slice(nokta)}` : `0.${'0'.repeat(-nokta)}${rakam}`;
  }
  return (m[1] === '-' ? '-' : '') + govde;
};

/**
 * iOS `ISO8601DateFormatter` (`.withInternetDateTime`, kesirli ve kesirsiz iki
 * deneme). `new Date()`in hoşgörüsü YOK: "2026-09-20" ya da "Sep 20" bir
 * internet tarih-saati değildir ve iOS onu çözmez → `null` (satır düşer).
 */
const ISO_INTERNET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export const iosTarih = (ham: unknown): Date | null => {
  if (typeof ham !== 'string' || !ISO_INTERNET.test(ham)) return null;
  const d = new Date(ham);
  return Number.isNaN(d.getTime()) ? null : d;
};

// ── ② Dosya (iOS `RecordHallPosition` — `ActiveMission` aynası) ──────────

/** Sunucunun `ActiveMissionCloseReason`ı. Bilinmeyen ham kod `null` — ham kod ASLA basılmaz. */
export type KapanisSebebi = 'TAKE_PROFIT' | 'STOP_LOSS' | 'LIQUIDATION' | 'MANUAL' | 'SIGNAL_CLOSE';

const SEBEPLER: readonly KapanisSebebi[] = ['TAKE_PROFIT', 'STOP_LOSS', 'LIQUIDATION', 'MANUAL', 'SIGNAL_CLOSE'];

/** iOS `RecordHallCloseReason.from(raw:)` — `buyukHarf(.kod)` = yerelsiz büyük harf. */
export const kapanisSebebi = (ham: unknown): KapanisSebebi | null => {
  if (typeof ham !== 'string') return null;
  const k = ham.toUpperCase();
  return (SEBEPLER as readonly string[]).includes(k) ? (k as KapanisSebebi) : null;
};

/** Bir pozisyon dosyası. Alanların hepsi sunucu kolonudur; hiçbiri istemcide üretilmez. Fiyat yolu YOKTUR (saklanmıyor). */
export type KayitPozisyonu = {
  id: string;
  symbol: string;
  /** `leverage` (= `powerMultiplier`). */
  power: number;
  /** Giriş — kanonik ondalık dize. */
  entry: string;
  /** Likidasyon çizgisi (`liquidationPrice`). */
  liquidationLine: string | null;
  /** Kurduğun hedef — ya da kurmadığını söyleyen `null`. */
  targetLine: string | null;
  /** Kurduğun çizgi — ya da kurmadığını söyleyen `null`. */
  stopLine: string | null;
  /** Seni alan tick. */
  closePrice: string | null;
  closeReason: KapanisSebebi | null;
  openedAt: Date;
  closedAt: Date | null;
};

/** Dosyayı AÇAN değer — yalnız gerçek LIQUIDATION. `MANUAL` ve öteki kapanışlar düşüş değildir. */
export const dususMu = (p: KayitPozisyonu): boolean => p.closeReason === 'LIQUIDATION';

/** Kıyas tarafı: LIQUIDATION dışı bir sebeple KAPANMIŞ pozisyon (sebebi bilinmeyen sayılmaz). */
export const kapanisMi = (p: KayitPozisyonu): boolean => p.closeReason !== null && p.closeReason !== 'LIQUIDATION';

/** Açık kaldığı süre (sn). Kapanmamışsa `null` — süre uydurulmaz. */
export const acikSure = (p: KayitPozisyonu): number | null =>
  p.closedAt ? (p.closedAt.getTime() - p.openedAt.getTime()) / 1000 : null;

/** Sıralama anı: kapanış, yoksa açılış (iOS `closedAt ?? openedAt`). */
const an = (p: KayitPozisyonu): number => (p.closedAt ?? p.openedAt).getTime();

// ── ③ Kaynak çevirisi (iOS `RecordHallKaynak.dosyalar` / `.atamaAni`) ─────

/** Sunucu `Position` telinin bu ekranın okuduğu kesiti (Server `sanitizeMission`). */
export type PozisyonTel = {
  id: string;
  symbol: string;
  leverage?: number | null;
  entryPrice: string;
  liquidationPrice?: string | null;
  stopLossPrice?: string | null;
  takeProfitPrice?: string | null;
  closePrice?: string | null;
  closeReason?: string | null;
  openedAt: string;
  closedAt?: string | null;
};

export type KaynakSonucu = {
  /** Yeni dosya üstte. */
  dosyalar: KayitPozisyonu[];
  /** Zorunlu alanı çözülemediği için düşen satır sayısı — sessiz kayıp SAYILIR. */
  atlanan: number;
};

/** Kapanmış pozisyonları çekirdeğin tipine çevirir. Açık pozisyon bir kayıt değil bir niyettir: `closedAt` yoksa satır düşer. */
export const dosyalar = (pozisyonlar: readonly PozisyonTel[]): KaynakSonucu => {
  const out: KayitPozisyonu[] = [];
  let atlanan = 0;
  for (const p of pozisyonlar) {
    const acildi = iosTarih(p.openedAt);
    const kapandi = iosTarih(p.closedAt);
    const giris = ondalikOku(p.entryPrice);
    if (!acildi || !kapandi || giris === null) {
      atlanan += 1;
      continue;
    }
    out.push({
      id: p.id,
      symbol: p.symbol,
      // `leverage` yoksa 1: güç çarpanının yokluğu "çarpansız" demektir (sunucu kolonu opsiyonel).
      power: Math.max(1, p.leverage ?? 1),
      entry: giris,
      liquidationLine: ondalikOku(p.liquidationPrice),
      targetLine: ondalikOku(p.takeProfitPrice),
      stopLine: ondalikOku(p.stopLossPrice),
      closePrice: ondalikOku(p.closePrice),
      closeReason: kapanisSebebi(p.closeReason),
      openedAt: acildi,
      closedAt: kapandi,
    });
  }
  // Yeni dosya üstte (kararlı sıralama: eşit anlar gelen sırayı korur).
  return { dosyalar: [...out].sort((a, b) => an(b) - an(a)), atlanan };
};

/** Deseni yazan YEDİNCİ dosyanın kapanış anı — seans o an yazılır. Saat GİRDİDİR. */
export const atamaAni = (ds: readonly KayitPozisyonu[]): Date | null => {
  const dususler = ds.filter(dususMu).sort((a, b) => an(a) - an(b));
  if (dususler.length < DOSYA_ESIGI) return null;
  const yedinci = dususler[DOSYA_ESIGI - 1];
  return yedinci.closedAt ?? yedinci.openedAt;
};

// ── ④ Desen (iOS `RecordHallPattern` / `RecordHallPatternGate`) ──────────

/** Bir desen için gereken dosya sayısı (iOS `filesRequired`; "A pattern needs seven"). */
export const DOSYA_ESIGI = 7;
/** Desen katmanını açan dönüş serisi (iOS `returnDaysRequired`; `ember` "a 7-day return streak"). */
export const DONUS_GUN_ESIGI = 7;

export type Desen =
  | { tur: 'noLine' }
  | { tur: 'noTarget' }
  | { tur: 'heldTooLong' }
  | { tur: 'heavyHand' }
  | { tur: 'samePair'; symbol: string };

/** iOS `RecordHallPattern.localizationKey`. */
export const desenAnahtari = (d: Desen): string => `recordhall.pattern.${d.tur}`;

/** Kilitli kapı "LOCKED" demez, KALAN MESAFEYİ söyler. `read([])` = "desen yok" (bu da bir okumadır). */
export type DesenKapisi =
  | { tur: 'needFiles'; have: number }
  | { tur: 'needDays'; have: number }
  | { tur: 'read'; desenler: Desen[] };

/** iOS `RecordHallReading.median`. */
export const medyan = (degerler: readonly number[]): number | null => {
  if (degerler.length === 0) return null;
  const s = [...degerler].sort((a, b) => a - b);
  const orta = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[orta] : (s[orta - 1] + s[orta]) / 2;
};

/** UTC gün anahtarı `yyyy-MM-dd` (sunucu `utcMidnight` ile aynı kesim). */
export const gunAnahtari = (t: Date): string => {
  const y = String(t.getUTCFullYear()).padStart(4, '0');
  const a = String(t.getUTCMonth() + 1).padStart(2, '0');
  const g = String(t.getUTCDate()).padStart(2, '0');
  return `${y}-${a}-${g}`;
};

/** iOS `majoritySymbol`: tek parite çoğunluğu taşıyor VE en az iki ayrı UTC güne yayılıyor mu. */
export const cogunlukSembolu = (pencere: readonly KayitPozisyonu[], esik: number): string | null => {
  const sayim = new Map<string, number>();
  for (const p of pencere) sayim.set(p.symbol, (sayim.get(p.symbol) ?? 0) + 1);
  let enIyi: [string, number] | null = null;
  // iOS `max(by:)`: eşitlikte İLK en büyük kalır. Eşik çoğunluk olduğundan
  // eşiği geçen iki parite olamaz; sıra sonucu değiştirmez.
  for (const kayit of sayim) if (!enIyi || enIyi[1] < kayit[1]) enIyi = kayit;
  if (!enIyi || enIyi[1] < esik) return null;
  const sembol = enIyi[0];
  const gunler = new Set(pencere.filter(p => p.symbol === sembol).map(p => gunAnahtari(p.closedAt ?? p.openedAt)));
  return gunler.size >= 2 ? sembol : null;
};

/**
 * iOS `RecordHallReading.readPattern` — yedi (ya da daha çok) dosyayı ÇAPRAZ okur.
 * Her ölçüt yalnız sunucu kolonudur; hiçbir ölçüt yeni bir sayı üretmez.
 *
 * @param positions oyuncunun KENDİ kapalı pozisyonları
 * @param returnStreakLongest sunucu-otoriter `longestStreak`
 */
export const desenOku = (positions: readonly KayitPozisyonu[], returnStreakLongest: number): DesenKapisi => {
  const dususler = positions.filter(dususMu).sort((a, b) => an(a) - an(b));
  if (dususler.length < DOSYA_ESIGI) return { tur: 'needFiles', have: dususler.length };
  if (returnStreakLongest < DONUS_GUN_ESIGI) return { tur: 'needDays', have: Math.max(0, returnStreakLongest) };

  // Desen en son YEDİ dosyadan okunur: yedi bir eşik, pencere de yedi.
  const pencere = dususler.slice(-DOSYA_ESIGI);
  const kapanislar = positions.filter(kapanisMi);
  const bulunan: Desen[] = [];

  // ÇOĞUNLUK: yedinin dördü. "Yedisinde de" deseni imkânsız kılar, "birinde bile" hikâyeye döner.
  const cogunluk = Math.floor(pencere.length / 2) + 1;

  if (pencere.filter(p => p.stopLine === null).length >= cogunluk) bulunan.push({ tur: 'noLine' });
  if (pencere.filter(p => p.targetLine === null).length >= cogunluk) bulunan.push({ tur: 'noTarget' });

  // Kıyas kapanışı yoksa iki kıyas deseni OKUNMAZ — kıyassız iddia uydurmadır.
  const sureler = (ps: readonly KayitPozisyonu[]) => ps.map(acikSure).filter((s): s is number => s !== null);
  const dususSuresi = medyan(sureler(pencere));
  const kapanisSuresi = medyan(sureler(kapanislar));
  if (dususSuresi !== null && kapanisSuresi !== null && dususSuresi > kapanisSuresi) bulunan.push({ tur: 'heldTooLong' });

  const dususGucu = medyan(pencere.map(p => p.power));
  const kapanisGucu = medyan(kapanislar.map(p => p.power));
  if (dususGucu !== null && kapanisGucu !== null && dususGucu > kapanisGucu) bulunan.push({ tur: 'heavyHand' });

  const sembol = cogunlukSembolu(pencere, cogunluk);
  if (sembol !== null) bulunan.push({ tur: 'samePair', symbol: sembol });

  return { tur: 'read', desenler: bulunan };
};

// ── ⑤ Seans ve mühür (iOS `LessonState` / `Lesson`) ─────────────────────

export type DersDurumu =
  /** Seans açık; `positionsSince` = atamadan beri açılan pozisyon sayısı. */
  | { tur: 'open'; positionsSince: number }
  /** LESSON TAKEN — `onAttempt`. pozisyonda, `at` anında. Geri alınamaz. */
  | { tur: 'taken'; at: Date; onAttempt: number };

export type Ders = { desen: Desen; assignedAt: Date; durum: DersDurumu };

/** İlk uyan pozisyonda durur — sonraki hiçbir pozisyon sonucu değiştiremez. */
export const ilkUyan = (sonrasi: readonly KayitPozisyonu[], uyar: (p: KayitPozisyonu) => boolean): DersDurumu => {
  for (let i = 0; i < sonrasi.length; i += 1) {
    const p = sonrasi[i];
    if (uyar(p)) return { tur: 'taken', at: p.closedAt ?? p.openedAt, onAttempt: i + 1 };
  }
  return { tur: 'open', positionsSince: sonrasi.length };
};

/** Üst üste ÜÇ pozisyon aynı güç: üçüncüsünün AÇILIŞINDA alınır. */
export const ucluAyniGuc = (sonrasi: readonly KayitPozisyonu[]): DersDurumu => {
  for (let i = 2; i < sonrasi.length; i += 1) {
    const a = sonrasi[i - 2].power;
    const b = sonrasi[i - 1].power;
    const c = sonrasi[i].power;
    if (a === b && b === c) return { tur: 'taken', at: sonrasi[i].openedAt, onAttempt: i + 1 };
  }
  return { tur: 'open', positionsSince: sonrasi.length };
};

/**
 * iOS `RecordHallReading.lesson(for:assignedAt:positions:)` — seansı yazar ve mührü türetir.
 * Seans, atamadan SONRA AÇILAN pozisyonlara `openedAt` sırasıyla uygulanır.
 */
export const dersOku = (desen: Desen, assignedAt: Date, positions: readonly KayitPozisyonu[]): Ders => {
  const sinir = assignedAt.getTime();
  const sonrasi = positions
    .filter(p => p.openedAt.getTime() > sinir)
    .sort((a, b) => a.openedAt.getTime() - b.openedAt.getTime());
  let durum: DersDurumu;
  switch (desen.tur) {
    case 'noLine':
      durum = ilkUyan(sonrasi, p => p.stopLine !== null);
      break;
    case 'noTarget':
      durum = ilkUyan(sonrasi, p => p.targetLine !== null);
      break;
    case 'samePair':
      durum = ilkUyan(sonrasi, p => p.symbol !== desen.symbol);
      break;
    case 'heldTooLong':
      // "Close it at your line, early or not at all": LIQUIDATION dışı her kapanış.
      // Hâlâ açık pozisyon seansı KAPATMAZ, açık bırakır.
      durum = ilkUyan(sonrasi, p => p.closedAt !== null && kapanisMi(p));
      break;
    case 'heavyHand':
      durum = ucluAyniGuc(sonrasi);
      break;
  }
  return { desen, assignedAt, durum };
};

// ── ⑥ Zincir satırları ve ikinci geçiş (iOS `RecordHallRun` / `Day` / `SecondPass`) ──
//
// ⚠ ÇAĞIRANI YOK — iOS'ta da yok ve bilerek: oyuncunun KENDİ LFA koşu
//   geçmişini veren bir uç YOK (iOS `RecordHallKaynak` başlığı; Server
//   `origin/sk` `lfa.route.ts`te de `history`/`scores` ucu yok). "Henüz
//   koşmadın" yazmak koşmuş bir oyuncuya YALAN olurdu; bölüm çizilmez.
//   Kural çekirdekte taşınır ki uç doğduğunda yeniden yazılmasın.

/** Bir Omegatsu = bir zincir = bir satır (`LFAScoreEntry` aynası). */
export type KayitKosusu = { id: string; scoredAt: Date; score: number; peakAps: number };

export type KayitGunu = {
  /** `yyyy-MM-dd` (UTC). */
  dayKey: string;
  runs: KayitKosusu[];
  chains: number;
  bestScore: number;
  peakAps: number;
};

/** iOS `days(from:)`: UTC güne gruplar; yeni gün üstte, gün içinde yeni zincir üstte. */
export const gunler = (runs: readonly KayitKosusu[]): KayitGunu[] => {
  const kova = new Map<string, KayitKosusu[]>();
  for (const r of runs) {
    const k = gunAnahtari(r.scoredAt);
    kova.set(k, [...(kova.get(k) ?? []), r]);
  }
  return [...kova.entries()]
    .map(([dayKey, rs]) => {
      const sirali = [...rs].sort((a, b) => b.scoredAt.getTime() - a.scoredAt.getTime());
      return {
        dayKey,
        runs: sirali,
        chains: sirali.length,
        bestScore: sirali.length ? Math.max(...sirali.map(r => r.score)) : 0,
        peakAps: sirali.length ? Math.max(...sirali.map(r => r.peakAps)) : 0,
      };
    })
    .sort((a, b) => (a.dayKey < b.dayKey ? 1 : a.dayKey > b.dayKey ? -1 : 0));
};

export type IkinciGecis =
  | { tur: 'targetUnknown'; chains: number }
  | { tur: 'notFinished'; chains: number; target: number }
  /** Gün bitti; `extra` = hedefin ÜSTÜNDEKİ zincirler. */
  | { tur: 'finished'; chains: number; target: number; extra: number };

/** iOS `secondPass(day:target:)` — hedef SUNUCUDAN gelir; yoksa `targetUnknown` (hesaplanmaz). */
export const ikinciGecis = (gun: KayitGunu, target: number | null | undefined): IkinciGecis => {
  if (target === null || target === undefined || target <= 0) return { tur: 'targetUnknown', chains: gun.chains };
  if (gun.chains >= target) return { tur: 'finished', chains: gun.chains, target, extra: gun.chains - target };
  return { tur: 'notFinished', chains: gun.chains, target };
};

// ── ⑦ Android dürüstlük kapısı (iOS'ta yok — gerekçe aşağıda) ───────────

/**
 * Desen bölümünün ne çizeceği. iOS iki okumanın düşüşünü SÖYLEMEZ:
 * pozisyon okuması düşerse `closedPositions` boş kalır ("NO FALL YET" ·
 * "0 OF 7 FILES"), seri okunamazsa `longestStreak ?? 0` ("0 OF 7 DAYS").
 * İkisi de "okuyamadım"ı "yok" şeklinde basar. Burada okunamayan şey HATA
 * cümlesiyle söylenir, okunmakta olan şey için hiçbir sayı basılmaz.
 *
 * Seri yalnız yedi dosyadan SONRA gerekir: dosya kapısı seriye bakmaz
 * (iOS sırası — `needFiles` önce), bu yüzden seri yokken de dosya mesafesi söylenir.
 */
export type KapiGorunumu = { tur: 'hata'; mesaj: string } | { tur: 'bekleniyor' } | { tur: 'kapi'; kapi: DesenKapisi };

export const kapiGorunumu = (
  ds: readonly KayitPozisyonu[] | undefined,
  dosyaHatasi: string | undefined,
  seri: number | undefined,
  seriHatasi: string | undefined,
): KapiGorunumu => {
  if (dosyaHatasi !== undefined) return { tur: 'hata', mesaj: dosyaHatasi };
  if (!ds) return { tur: 'bekleniyor' };
  if (ds.filter(dususMu).length < DOSYA_ESIGI) return { tur: 'kapi', kapi: desenOku(ds, 0) };
  if (seriHatasi !== undefined) return { tur: 'hata', mesaj: seriHatasi };
  if (seri === undefined) return { tur: 'bekleniyor' };
  return { tur: 'kapi', kapi: desenOku(ds, seri) };
};
