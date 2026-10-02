/**
 * KARAR 36 cümlesinin dili — tek anahtar, Server'ın tek metni (`dil.json`).
 * Dil seçimi kabuğunki (`skDil`); seçili dilde yoksa EN.
 */
import { skDil } from '../kabuk/dil';
import tablo from './dil.json';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en: tablo.en, tr: tablo.tr };

export const hT = (anahtar: string): string =>
  TABLO[skDil() === 'tr' ? 'tr' : 'en'][anahtar] ?? TABLO.en[anahtar] ?? anahtar;
