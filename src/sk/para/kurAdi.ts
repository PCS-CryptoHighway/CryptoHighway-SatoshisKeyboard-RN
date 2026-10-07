/**
 * KUR ADI (h.34; orkestra 2026-10-07, Server tur 8): CH 1.3'ün oyun parası sözleşmede
 * hâlâ `'USD'` kodunu taşır (`quoteAsset`, `useTopUps('USD')`, cüzdan `usdBalance`) — kod
 * ve API değeri KALIR. Ekrana basılan ad ise rol terimidir: **VIRTUAL $ / SANAL $**
 * (cümle içinde virtual $ / sanal $). Başka kodlar (GOLD, eşya adı) aynen döner.
 */
import i18next from 'i18next';

const trMi = (): boolean => (i18next.language ?? 'en').toLowerCase().startsWith('tr');

/** Etiket biçimi (çip, sekme, kur hücresi): VIRTUAL $ / SANAL $. */
export const sanalKurEtiketi = (): string => (trMi() ? 'SANAL $' : 'VIRTUAL $');

/** Cümle biçimi: virtual $ / sanal $. */
export const sanalKurCumle = (): string => (trMi() ? 'sanal $' : 'virtual $');

/** Sözleşme kodu → ekran adı: 'USD' → VIRTUAL $ / SANAL $; öteki kodlar aynen. */
export const kurEtiketi = (kod: string | null | undefined): string => (kod === 'USD' ? sanalKurEtiketi() : kod ?? '');
