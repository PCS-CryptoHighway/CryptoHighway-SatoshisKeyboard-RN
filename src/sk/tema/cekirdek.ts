/**
 * Tema ÇEKİRDEĞİ — paketin yüzeyi (A-7, 2026-10-01).
 *
 * `@ch/sk-core` (web reposu `packages/sk-core`, W-A1) doğduğunda `tokens.ts` +
 * `roller.ts` pakete `theme/` olarak taşınır ve bu dosya TEK SATIRA iner:
 *
 *     export * from '@ch/sk-core/theme';
 *
 * RN katmanı (`useTema.ts`, `stil.ts`, `yonetici.ts`, `platform.ts`) yalnız
 * buradan okur; taşınmada başka dosya değişmez (D: tek ev).
 */
export * from './tokens';
export * from './roller';
