/**
 * Klavye renk matematiği (A-8) — iOS `SKKlavyeRenk` birebir. `'worklet'`
 * işaretli: aynı fonksiyon UI iş parçacığında (Reanimated) ve testte koşar.
 * Renkler `RRGGBB` dizesi (kanon tablo `malzeme.ts`), vektör `[r,g,b]` 0…1.
 */

export type Rgb = [number, number, number];

export function rgb(hex: string): Rgb {
  'worklet';
  const n = parseInt(hex, 16) || 0;
  return [(Math.floor(n / 65536) % 256) / 255, (Math.floor(n / 256) % 256) / 255, (n % 256) / 255];
}

export function css(v: Rgb, alfa = 1): string {
  'worklet';
  const r = Math.round(Math.min(1, Math.max(0, v[0])) * 255);
  const g = Math.round(Math.min(1, Math.max(0, v[1])) * 255);
  const b = Math.round(Math.min(1, Math.max(0, v[2])) * 255);
  return alfa >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alfa})`;
}

/** İki hex arası (sRGB doğrusal karışım) — CSS `transition … ease`. */
export function ara(a: string, b: string, t: number): Rgb {
  'worklet';
  if (t <= 0) return rgb(a);
  if (t >= 1) return rgb(b);
  const x = rgb(a), y = rgb(b);
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
}

/** Bırakış: flaş rengi (pay 1) → dinlenme rengi (pay 0). */
export function sonum(flas: string, dinlenme: Rgb, pay: number): Rgb {
  'worklet';
  if (pay <= 0) return dinlenme;
  const f = rgb(flas);
  if (pay >= 1) return f;
  return [dinlenme[0] + (f[0] - dinlenme[0]) * pay, dinlenme[1] + (f[1] - dinlenme[1]) * pay, dinlenme[2] + (f[2] - dinlenme[2]) * pay];
}

/** CSS `cubic-bezier(x1,y1,x2,y2)` — t Newton ile (8 adım), y(t). */
export function bezier(x: number, x1: number, y1: number, x2: number, y2: number): number {
  'worklet';
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const mt = 1 - t;
    const xt = 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t;
    const dx = 3 * mt * mt * x1 + 6 * mt * t * (x2 - x1) + 3 * t * t * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    t -= (xt - x) / dx;
    t = Math.min(1, Math.max(0, t));
  }
  const mt = 1 - t;
  return 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t;
}

/** CSS `ease` = cubic-bezier(0.25, 0.1, 0.25, 1). */
export function ease(x: number): number {
  'worklet';
  return bezier(x, 0.25, 0.1, 0.25, 1);
}

/** CSS `ease-out` = cubic-bezier(0, 0, 0.58, 1). */
export function easeOut(x: number): number {
  'worklet';
  return bezier(x, 0, 0, 0.58, 1);
}

/** CSS `ease-in-out` = cubic-bezier(0.42, 0, 0.58, 1). */
export function easeInOut(x: number): number {
  'worklet';
  return bezier(x, 0.42, 0, 0.58, 1);
}
