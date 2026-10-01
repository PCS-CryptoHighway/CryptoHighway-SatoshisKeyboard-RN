/**
 * iOS `Color.opacity(x)` — tema rolünün (`useTema().renk.*`) üstüne alfa.
 * Rol dizesi `#RRGGBB` ya da `rgba(r,g,b,a)` gelir (`renkDizesi`); alfa
 * çarpılır, renk değişmez. Tanınmayan biçim olduğu gibi döner (uydurma yok).
 */
import { renkDizesi } from '../../../tema';

export const saydam = (renk: string, alfa: number): string => {
  const hex = /^#([0-9a-f]{6})$/i.exec(renk);
  if (hex) return renkDizesi(hex[1].toUpperCase(), alfa);
  const rgba = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(renk.replace(/\s/g, ''));
  if (rgba) return `rgba(${rgba[1]},${rgba[2]},${rgba[3]},${Number(rgba[4]) * alfa})`;
  return renk;
};
