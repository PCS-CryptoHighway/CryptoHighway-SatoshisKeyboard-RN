/**
 * Mağazanın KİMLİK renkleri (A-16) — temaya bağlanmayan, iOS `Color.swift`te
 * sabit hex olarak yaşayan değerler (`origin/sk` @ 4e6228de, satırlarıyla).
 * Tema renkleri (`brandCyan` = vurgu, `brandAmber` = amber, soluk, metin…)
 * `useTema().renk`ten okunur; burada YALNIZ temanın taşımadıkları var.
 *
 * ⚠ A-7'nin `KIMLIK_RENKLERI`ne ait olmaya aday (birleştirene not): mağaza
 *   `src/sk/tema/**`e yazmaz; tek yerde, kaynağıyla tutulur.
 */
import type { KademeAnahtari } from './kurallar';
import type { Rdl } from '../../tema';

export const MAGAZA_KIMLIK = {
  /** `Color.swift:491-493` — kademe renkleri (Basic = brandCyan, temadan). */
  tierPremium: '#00BFFF',
  tierPro: '#A78BFA',
  tierUltimate: '#FF0033',
  /** `Color.swift:230` · `:236`. */
  tierAncient: '#F97316',
  tierPrimal: '#EF4444',
  /** `Color.swift:692` · `:675` (`dropNormal = madalyaGumus`). */
  dropBasicGri: '#808080',
  dropNormal: '#C0C0C0',
  /** `Color.swift:136` — Genesis/kervan altını. */
  kervanAltini: '#FACC15',
  /** `Color.swift:216` — "bir şey çalışmıyor" (hata yüzeyi; brandRed değil). */
  statusAlarm: '#F87171',
  /** `Color.swift:146` · inkOnGold. */
  brandGold: '#FFD700',
  inkOnGold: '#020E14',
} as const;

/** iOS kart `tierColor`: Basic `.brand` (= brandCyan, temanın vurgusu), öbürleri sabit. */
export const kademeRengi = (k: KademeAnahtari, renk: Rdl): string =>
  k === 'basic'
    ? renk.brandCyan
    : k === 'premium'
    ? MAGAZA_KIMLIK.tierPremium
    : k === 'pro'
    ? MAGAZA_KIMLIK.tierPro
    : MAGAZA_KIMLIK.tierUltimate;

/**
 * iOS `.opacity(x)` — `#RRGGBB` ya da temanın `rgba(r,g,b,a)` dizesi alır,
 * alfayı ÇARPAR (rgba'nın kendi alfası korunur) ve `rgba(…)` döner.
 */
export const alfa = (renk: string, a: number): string => {
  const k = Math.min(1, Math.max(0, a));
  const rgba = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(renk.replace(/\s/g, ''));
  if (rgba) return `rgba(${rgba[1]},${rgba[2]},${rgba[3]},${+(Number(rgba[4]) * k).toFixed(4)})`;
  const h = renk.replace('#', '');
  const kanal = (i: number) => parseInt(h.slice(i * 2, i * 2 + 2), 16) || 0;
  return `rgba(${kanal(0)},${kanal(1)},${kanal(2)},${+k.toFixed(4)})`;
};
