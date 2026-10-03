/**
 * SK PACKS dili (A-24) — iOS `AppLocale.t("sk.paket.*", value:)` +
 * `SKPaketMetin.t("paket.*")` (KARAR 55, iOS d57474b2).
 *
 * Tablo kendi klasöründe (`dil/{en,tr}.json`, `araclar/ayna.mjs` iOS
 * `Localizable.strings` › `sk.paket.*` ve `SKPaket.strings`ten üretir, `--dogrula`
 * ile bekçiler); ortak kabuk tablosuna yazılmaz. Dil SEÇİMİ kabuğunkidir
 * (`skDil`, i18next) — iki kaynak yok. Anahtar yoksa varsayılan basılır
 * (iOS `value:` / `enYedek`), sessiz boşluk olmaz.
 */
import { skDil } from '../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { HATA_METNI, KEYS_KAYNAK_METNI, hataAnahtari, type PaketHatasi } from './sozlesme';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const paketDili = skDil;

export const paketT = (anahtar: string, varsayilan: string): string =>
  TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? varsayilan;

/** KEYS kaynak satırı — iki hâl (`/sk/wallet keysEarnable`; iOS `SKPaketMetin.keysKaynak`). */
export const keysKaynakMetni = (kazanilir: boolean): string =>
  paketT(...KEYS_KAYNAK_METNI[kazanilir ? 'kazanilir' : 'kazanilmaz']);

/**
 * Paket hatasının oyuncu cümlesi (iOS `SKPaketHatasi.metin`). 409
 * PACK_CURRENCY_CLOSED: sunucunun cümlesi SEÇİLİ dilde; yoksa tablo kopyası
 * = önek + `keysKaynak(false)` (Server `paket.service.ts` `keysKapali()`,
 * iOS `SKPaketMetin.keysKapali` — aynı birleştirme).
 */
export const hataMetni = (h: PaketHatasi): string => {
  if (h.tur === 'paraKapali') {
    const sunucu = paketDili() === 'tr' ? h.tr : h.en;
    return sunucu ?? `${paketT(...HATA_METNI.paraKapali)} ${keysKaynakMetni(false)}`;
  }
  return paketT(...hataAnahtari(h));
};
