/**
 * CH ekranlarının SK dili (A-12). Kabuğun tablosuyla aynı biçim (düz `sk.*`
 * anahtarı, iOS `Localizable.strings`ten EN+TR birebir; ölçüm 2026-10-01,
 * iOS `sk` @ 4e6228de). Anahtar adları iOS'unkiler — ikinci ad doğmaz.
 * Önce bu tablo, sonra kabuğunki (`skT`), sonra varsayılan metin.
 * Kalıcı ev Server (S-A2 · ANDROID-MIMARI-NOTU §9 D1).
 */
import { skDil, skT } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const ekT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? skT(anahtar, varsayilan);
