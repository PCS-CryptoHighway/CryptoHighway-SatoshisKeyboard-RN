/**
 * UYANIŞIN ON ÜÇ VURUŞU (A-8) — iOS `SK/Cekirdek/SKUyanisVuruslari.swift` birebir.
 *
 * Uyanış bir animasyon değil bir ZAMAN ÇİZELGESİdir. Kaynak prototipin
 * `config/onboarding-beats.ts` (12 satırlık tablo) + `Landing.tsx` (13'lük
 * `ORDER` ve adlandırılmış zamanlamalar). 12 mi 13 mü: `waking` bir satır
 * değil bir GEÇİŞTİR (tuşa basıldığı an başlar, `WAKE_MS` sonra `awake`).
 *
 * ⚠ TABLO SANİYELERİ SAHNE ANLARIDIR, ZAMANLAYICI DEĞİL: `strike-result` 27 sn
 *   yazar çünkü strike 15 sn sürer. Zamanlayıcıyla yürüyen kısım `ZAMANLAR`dır.
 * ⚠ Sıra Server `sk-onboarding/onboarding.rules.ts` `SK_BEATS` ile aynı
 *   (`POST /sk/onboarding/beat` bu adları kabul eder). Test iki listeyi sayar.
 */

export const VURUSLAR = [
  'intro',
  'prompt',
  'waking',
  'awake',
  'strike-offer',
  'strike-live',
  'strike-result',
  'leaderboard',
  'connect',
  'identity',
  'arcade-call',
  'arcade-locked',
  'arcade-result',
] as const;

export type SkVurus = (typeof VURUSLAR)[number];

export const vurusMu = (x: unknown): x is SkVurus =>
  typeof x === 'string' && (VURUSLAR as readonly string[]).includes(x);

/** Çizelgedeki sıra (0-tabanlı). */
export const sira = (v: SkVurus): number => VURUSLAR.indexOf(v);

/** Sunum panelindeki sahne anı (sn); `waking`in yoktur. */
export const TABLO_SANIYESI: Record<SkVurus, number | null> = {
  intro: 0,
  prompt: 4,
  waking: null,
  awake: 5,
  'strike-offer': 9,
  'strike-live': 12,
  'strike-result': 27,
  leaderboard: 28,
  connect: 33,
  identity: 40,
  'arcade-call': 48,
  'arcade-locked': 55,
  'arcade-result': 115, // 1:55
};

/** Sıradaki vuruş; son vuruşta `null`. */
export const sonraki = (v: SkVurus): SkVurus | null => VURUSLAR[sira(v) + 1] ?? null;

/** Sunum panelinin tablosu — `waking` HARİÇ. */
export const TABLO: SkVurus[] = VURUSLAR.filter(v => TABLO_SANIYESI[v] !== null);

/** Zamanlayıcısız: verilen saniyede tabloya göre hangi vuruş. */
export const tabloVurusu = (saniye: number): SkVurus | null => {
  let bulunan: SkVurus | null = null;
  for (const v of TABLO) {
    const an = TABLO_SANIYESI[v]!;
    if (saniye + 1e-9 >= an) bulunan = v;
    else break;
  }
  return bulunan;
};

/**
 * Adlandırılmış zamanlamalar (ms) — `Landing.tsx` "Beat timings" bloğu,
 * `StrikeStage.tsx` `TRANSFORM_MS`, `ConnectStage.tsx` `IDENTITY_MS`.
 * Adlar iOS `SKUyanisZamanlari`nın adlarıdır.
 */
export const ZAMANLAR = {
  satir1BaslamaMs: 300, //       T_LINE1
  satir1BitisMs: 2_500, //       T_LINE1_END
  satir2BitisMs: 3_700, //       T_LINE2_END
  istemMs: 4_000, //             T_PROMPT
  uyanmaMs: 900, //              WAKE_MS
  aiGecikmesiMs: 1_000, //       AI_DELAY_MS
  teklifAiSonrasiMs: 900, //     OFFER_AFTER_AI_MS
  sonuctanTabloyaMs: 1_800, //   RESULT_TO_BOARD_MS
  tablodanBaglantiyaMs: 5_200, // BOARD_TO_CONNECT_MS
  donusumMs: 900, //             TRANSFORM_MS
  kimlikMs: 8_000, //            IDENTITY_MS
} as const;

/** `Landing.tsx` `setInterval(…, 42)` — AI satırının harf aralığı. */
export const AI_HARF_MS = 42;
/** Klavye kabının belirmesi (`duration-[1400ms]`). */
export const KLAVYE_BELIRME_MS = 1_400;
/** AI satırında kaç harfte bir tık (`count % 3`). */
export const AI_TIK_ADIMI = 3;

/** awake → strike-offer: AI susar, sonra teklif gelir. */
export const teklifeKalanMs = (harf: number): number =>
  ZAMANLAR.aiGecikmesiMs + harf * AI_HARF_MS + ZAMANLAR.teklifAiSonrasiMs;

/** Bir kare (60 Hz) — "±1 kare" kabulünün birimi. */
export const KARE_MS = 1000 / 60;
