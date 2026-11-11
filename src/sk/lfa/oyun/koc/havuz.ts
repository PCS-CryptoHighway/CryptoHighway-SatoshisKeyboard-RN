/**
 * LFA koç havuzları ve zamanlaması (X114-D4-3; iOS `LFAPlayView` Mind Coach L114–366 · L1858–1862 ·
 * L885–947 · L1022–1066 · L2114–2240).
 *
 * DİL [K] · KARAR 69 (K4): koç USTANIN SESİDİR — havuzlar iOS'taki gibi EN-kanonik, çevrilmez.
 * Baytlar iOS'la birebir (`__tests__/koc.test.ts` iOS kaynağından okuyup karşılaştırır).
 * iOS `koc_dili_guard`: «RULE 1: …» öneki ve «LISTEN TO ME.» havuza geri gelmez.
 */

/** Ortam — boşta (kombo 0) dönen davet. */
export const KOC_BOSTA = [
  'ask. how?',
  'lock in.',
  'back in. how?',
  'where?',
  'i do not quit.',
  'different. ask.',
] as const;

/** Ortam — kombo sürerken. Aynı havuz 28. dokunuşta da konuşur. */
export const KOC_AKTIF = [
  'keep asking.',
  'again. how?',
  'ask once more.',
  '+ + +',
  "don't stop. ask.",
  "they quit. you don't.",
  'thank them. keep asking.',
  'different. ask again.',
] as const;

/** Ortam — %18'lik sert zar (doktrin). */
export const KOC_SERT = [
  'IT WILL HURT MORE.',
  'COMFORT = LOSS.',
  'YOU HAVE TO LOCK IN AGAIN.',
  'ASK. HOW?',
  'DO NOT QUIT.',
  'I AM DIFFERENT.',
  'QUITTERS BUILT YOUR PATH.',
  'THANK THEM. ASK AGAIN.',
  'THOSE WHO STAY, WIN.',
  'THEY QUIT. YOU ASK.',
  'SAY THANK YOU. KEEP GOING.',
] as const;

/** EŞİK — ULTI penceresi açıldı. */
export const KOC_ULTI = ['LOCK IN. HOW?', 'BURN. ASK AGAIN.', 'AGAIN. NOW.', 'BURN. DO NOT QUIT.', 'ONE MORE. ASK.'] as const;

/** EŞİK — Omegatsu penceresi açıldı. */
export const KOC_OMEG = ['+ + +', 'it is open.', 'the window.', 'the window. ask.'] as const;

/** EŞİK — Omegatsu penceresi kapandı (tüketildi ya da kaçtı). */
export const KOC_OMEG_KAPANDI = [
  'Chain completed. so how about you?',
  'hey. you. ?',
  'again. how?',
  'comfort? loss.',
  'they quit here. did you?',
  'thank them. ask once more.',
  'different. one more chain.',
] as const;

/** Sayfa açılınca 1 sn sonra (iOS `onAppear`, medium, 3,0 sn). */
export const KOC_KARSILAMA = 'ask. how?';
/** Kombo eridiği an (iOS V9: yumuşak ton, 3,0 sn — acı zaten var, ses onu artırmaz). */
export const KOC_KAYIP = 'again. how?';

/** iOS sabitleri — saniye cinsinden tutuşlar ve oranlar. */
export const KOC = {
  /** `coachTick` en az bu kadar sessizlik ister. */
  beklemeSn: 4.5,
  /** Ortam zarında sert doktrin olasılığı. */
  sertOlasilik: 0.18,
  /** Kuşanılmışken, kombo sürerken sensei olasılığı (sert zardan sonra). */
  senseiOlasilik: 0.14,
  /** «keep asking» hatırlatması her N dokunuşta (kombo > 0). */
  dokunusAraligi: 28,
  /** Karşılama gecikmesi. */
  karsilamaSn: 1.0,
  /** `showCoachPrompt` varsayılan tutuşu. */
  tutusSn: 2.6,
  sertTutusSn: 2.8,
  senseiTutusSn: 3.2,
  esikTutusSn: 3.0,
  kapandiTutusSn: 3.4,
  karsilamaTutusSn: 3.0,
  kayipTutusSn: 3.0,
  /** Kuyruktaki eşik cümlesi, kaybolma bitince bu kadar sonra konuşur. */
  kuyrukSn: 0.5,
  /** Zamanlayıcı aralığı (iOS `coachTimer`). */
  tickSn: 1.0,
  /** İ-06: ilk 3 ULTI açılışında isimlendirme kapsülü konuşur, koç susar. */
  ultiIpucuSiniri: 3,
} as const;
