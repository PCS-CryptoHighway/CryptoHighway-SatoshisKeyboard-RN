/**
 * KUR ADI (h.34; orkestra 2026-10-07, Server tur 8): CH 1.3'ün oyun parası sözleşmede
 * yumuşak para koduyla gelir — eşya pazarı `quoteAsset`/`quoteItemName` `'P1X'`
 * (Server 2026-04 göçü), eski uçlar `'USD'` (`useTopUps('USD')`, mağaza `currency`).
 * Kod ve API değeri KALIR; hangisinin yumuşak para olduğuna yalnız `yumusakParaMi`
 * karar verir (`yumusakPara.ts`). Ekrana basılan ad rol terimidir: **VIRTUAL $ / SANAL $**
 * (cümle içinde virtual $ / sanal $). Başka kodlar (GOLD, eşya adı) aynen döner.
 */
import i18next from 'i18next';
import { yumusakParaMi } from './yumusakPara';

const trMi = (): boolean => (i18next.language ?? 'en').toLowerCase().startsWith('tr');

/** Etiket biçimi (çip, sekme, kur hücresi): VIRTUAL $ / SANAL $. */
export const sanalKurEtiketi = (): string => (trMi() ? 'SANAL $' : 'VIRTUAL $');

/** Cümle biçimi: virtual $ / sanal $. */
export const sanalKurCumle = (): string => (trMi() ? 'sanal $' : 'virtual $');

/**
 * Sözleşme kodu → ekran adı: yumuşak para ('P1X' · 'USD') → VIRTUAL $ / SANAL $;
 * öteki kodlarda eşya adı (`itemAdi`), o yoksa kodun kendisi.
 */
export const kurEtiketi = (kod: string | null | undefined, itemAdi?: string | null): string =>
  yumusakParaMi(kod) ? sanalKurEtiketi() : itemAdi ?? kod ?? '';
