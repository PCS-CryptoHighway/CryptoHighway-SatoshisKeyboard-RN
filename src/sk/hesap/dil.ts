/**
 * KARAR 36 cümlesinin dili — tek anahtar, Server'ın tek metni (`dil-tablo.json`).
 * Dil seçimi kabuğunki (`skDil`); seçili dilde yoksa EN.
 */
import { skDil } from '../kabuk/dil';
// Ad `dil-tablo`: `dil.json` adı Metro'da `./dil`i JSON'a çözüyordu (sourceExts: js·jsx·json·ts·tsx),
// `hT` undefined kalıyor, hesap sheet'i Android'de çizim hatası veriyordu (X122 ölçümü).
import tablo from './dil-tablo.json';

const TABLO: Record<'en' | 'tr', Record<string, string>> = { en: tablo.en, tr: tablo.tr };

export const hT = (anahtar: string): string =>
  TABLO[skDil() === 'tr' ? 'tr' : 'en'][anahtar] ?? TABLO.en[anahtar] ?? anahtar;
