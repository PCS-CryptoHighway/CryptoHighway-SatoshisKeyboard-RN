/**
 * SK TEMA — dışarıya açılan yüzey (A-7, 2026-10-01).
 *
 *   çekirdek (paket adayı, RN'siz) .. `cekirdek.ts` → `tokens.ts` + `roller.ts`
 *   RN katmanı ...................... `useTema()` · `temaStili()` · `SkTemaKapsami` ·
 *                                     `useSkTemaDurumu` (seçim, `sk_tema`/`sk_yazi`)
 *   A-10 kabuğunun adları ........... `rdl()` · `yaziRolu()` · `OLCU` · `HAREKET`
 *
 * Değerlerin iOS'la eşliği: `sozlesme/` (üretici + JSON) ve `__tests__/`.
 */
export * from './cekirdek';
export { aileStili, aileCoz } from './platform';
export { useSkTemaDurumu, TEMA_ANAHTARI, YAZI_ANAHTARI, simdikiEtkinTema } from './yonetici';
export { useTema, temaKur, SkTemaKapsami, rdl, yaziRolu, OLCU, HAREKET, type Tema, type Rdl } from './useTema';
export { temaStili } from './stil';
