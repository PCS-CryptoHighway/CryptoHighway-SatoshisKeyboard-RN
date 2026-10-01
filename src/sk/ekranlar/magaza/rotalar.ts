/**
 * Mağaza grubunun KAYDI (A-16) — A-13 kayıt kancasının biçimi
 * (`ANDROID-PARITE.md` §2): `{ yollar, ekranlar }`. `yol.ts` grupların
 * haritasını tabloya bindirir, `SkNavigator` ekranları döngüyle kaydeder;
 * bu grup ortak dosyaların hiçbir satırına dokunmaz.
 *
 * Dört yol `bos` → `rota` olur:
 *   purchaseSubscriptions · purchaseGold · packs → `SkMagaza` (sekme parametresi)
 *   subscriptionStatus                         → `SkAbonelikDurumu`
 */
import type React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { MagazaEkrani, MAGAZA_ROTASI } from './MagazaEkrani';
import { AbonelikDurumuEkrani, ABONELIK_DURUMU_ROTASI } from './AbonelikDurumuEkrani';

export const yollar = {
  purchaseSubscriptions: { rota: MAGAZA_ROTASI, params: { sekme: 'subscriptions' } },
  purchaseGold: { rota: MAGAZA_ROTASI, params: { sekme: 'gold' } },
  packs: { rota: MAGAZA_ROTASI, params: { sekme: 'packs' } },
  subscriptionStatus: { rota: ABONELIK_DURUMU_ROTASI },
} satisfies Partial<Record<SkYol, SkRnHedefi>>;

export const ekranlar: ReadonlyArray<{ ad: string; component: React.ComponentType }> = [
  { ad: MAGAZA_ROTASI, component: MagazaEkrani },
  { ad: ABONELIK_DURUMU_ROTASI, component: AbonelikDurumuEkrani },
];

export default { yollar, ekranlar };
