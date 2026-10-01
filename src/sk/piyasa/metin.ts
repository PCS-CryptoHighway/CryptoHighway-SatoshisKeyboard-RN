/**
 * Piyasa ekranlarının dili (A-25; iOS `SKPiyasaMetin.t`).
 *
 * `sk.m3.piyasa.*` anahtarları kendi düz tablosunda (`dil/{en,tr}.json`,
 * iOS `Localizable.strings`ten `sozlesme/uret.mjs` üretir); kabuğun ortak
 * anahtarları (`sk.m3.durum.*`, `sk.cip.manipulation`, `sk.birim.gold`…)
 * kabuğun tablosundan (`skT`). Dil seçimi i18next'inki — iki depo, tek seçim.
 * Anahtar yoksa varsayılan basılır, sessiz boşluk olmaz.
 */
import { skDil, skT } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const piyasaT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? skT(anahtar, varsayilan);
