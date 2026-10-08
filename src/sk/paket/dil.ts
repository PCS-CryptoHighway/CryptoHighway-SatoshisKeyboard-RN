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

/**
 * Kartın açıklaması seçili dilde (iOS 6ac74826 `SKPaketDTO.aciklama`): Server i18n `paket.json`
 * `blurb.<id>` (Blok 101; EN = `PACKS` blurb'ı bayt bayt). DTO'nun `blurb`u yalnız EN'dir —
 * yalnız kataloğun tanımadığı kimlikte yedek.
 */
export const paketAciklamasi = (paket: { id: string; blurb: string }): string => {
  switch (paket.id) {
    case 'scroll':
      return paketT('sk.paket.blurb.scroll', paket.blurb);
    case 'cosmetic':
      return paketT('sk.paket.blurb.cosmetic', paket.blurb);
    default:
      return paket.blurb;
  }
};

/**
 * Paketin adı seçili dilde (iOS Blok 117 `SKPaketDTO.ad`): Server i18n `paket.json` `ad.<id>` (Blok 113,
 * DERSLER KARAR 82 a — ad bir tanımdır, TR'de çevrilir; EN = `PACKS` `name`i bayt bayt). DTO'nun `name`i
 * EN kod adıdır — yalnız kataloğun tanımadığı kimlikte yedek.
 */
export const paketAdi = (paket: { id: string; name: string }): string => {
  switch (paket.id) {
    case 'scroll':
      return paketT('sk.paket.ad.scroll', paket.name);
    case 'cosmetic':
      return paketT('sk.paket.ad.cosmetic', paket.name);
    default:
      return paket.name;
  }
};

/**
 * Oran satırının etiketi seçili dilde (iOS Blok 117 `SKPaketOranDTO.etiket(paket:)`): Server i18n `paket.json`
 * `oran.<paket>.<oran>` (KARAR 82 b; EN = `PACKS` `label`ı bayt bayt). Katalogda olmayan satırda DTO `label`ı.
 */
export const oranEtiketi = (paketId: string, oran: { id: string; label: string }): string =>
  paketT(`sk.paket.oran.${paketId}.${oran.id}`, oran.label);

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
