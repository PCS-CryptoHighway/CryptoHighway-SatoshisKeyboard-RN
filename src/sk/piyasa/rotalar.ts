/**
 * Piyasa grubunun KAYIT DOSYASI (A-25 → A-13 kancası; ANDROID-PARITE §2).
 *
 * Biçim A-13 önerisinin birebiri: `{ yollar, ekranlar }`. `yol.ts` grupların
 * `yollar` haritasını tabloya bindirir (`bos` → `rota`), `SkNavigator` her
 * dünya yığınına `ekranlar`ı döngüyle kaydeder. Bu dosya ORTAK dosyalara
 * dokunmaz: A-13 birleşince tek satırla (grup listesine `piyasa`) bağlanır;
 * o güne dek iki yol boş kökte kalır (dürüst OFFLINE).
 *
 * İkisi de İTİLEN ekran olarak kaydolur (bugün RN'de gerçek ekranı olan ray
 * çipleri itilir — `sk-kabuk2` DURUM "bilinen farklar"). Dünya içinde açmak
 * (iOS `SKRayKoku`) A-12'nin kaydırma kanalı işiyle; ekranlar `dunya` alır.
 */
import type React from 'react';
import type { SkYol } from '../kabuk/sozlesme';
import type { SkRnHedefi } from '../kabuk/yol';
import { ManipulationEkrani } from './ManipulationEkrani';
import { TokenLaunchEkrani } from './TokenLaunchEkrani';

export const PIYASA_ROTALARI = {
  manipulation: 'SkManipulation',
  tokenLaunch: 'SkTokenLaunch',
} as const;

export type SkEkranKaydi = { ad: string; component: React.ComponentType<any> };

export const rotalar: { yollar: Partial<Record<SkYol, SkRnHedefi>>; ekranlar: SkEkranKaydi[] } = {
  yollar: {
    manipulation: { rota: PIYASA_ROTALARI.manipulation },
    tokenLaunch: { rota: PIYASA_ROTALARI.tokenLaunch },
  },
  ekranlar: [
    { ad: PIYASA_ROTALARI.manipulation, component: ManipulationEkrani },
    { ad: PIYASA_ROTALARI.tokenLaunch, component: TokenLaunchEkrani },
  ],
};

export default rotalar;
