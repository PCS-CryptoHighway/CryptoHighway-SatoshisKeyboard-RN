/**
 * LONCA KAYDI — A-13 rota kayıt kancası için grup dosyası (A-20).
 *
 * Şekil ANDROID-PARITE §2'nin önerisi: `{ yollar, ekranlar }`. `yol.ts`
 * grupların `yollar`ını tabloya bindirir (`orders`/`clash`: `bos` → `rota`),
 * `SkNavigator` `ekranlar`ı her dünya yığınına döngüyle kaydeder. Bu dosya
 * ortak dosyalara (yol.ts · SkNavigator.tsx · yol.test.ts) DOKUNMAZ; bağ A-13
 * birleşince tek satırdır (bugün A-13 dalı commit'siz — ölçüldü, 2026-10-01).
 *
 * `clashMaci` argümanlı Classic rota (`pushClashMatch(id:)`): `SKYol`da yok,
 * ebeveyni Clash lobisiyle gelir (ANDROID-PARITE §1.5).
 */
import type { ComponentType } from 'react';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import type { SkRnHedefi } from '../../kabuk/yol';
import type { SkYol } from '../../kabuk/sozlesme';
import { ClashLobiEkrani } from './clash/ClashLobiEkrani';
import { ClashMacEkrani } from './clash/ClashMacEkrani';
import { OrderHubEkrani } from './orders/OrderHubEkrani';
import { LONCA_ROTA } from './rotaAdlari';

export type SkEkranKaydi = {
  ad: string;
  component: ComponentType<any>;
  secenekler?: NativeStackNavigationOptions;
};

export type SkRotaGrubu = {
  yollar: Partial<Record<SkYol, NonNullable<SkRnHedefi>>>;
  ekranlar: SkEkranKaydi[];
};

export const loncaRotalari: SkRotaGrubu = {
  yollar: {
    orders: { rota: LONCA_ROTA.orderHub },
    clash: { rota: LONCA_ROTA.clashLobi },
  },
  ekranlar: [
    { ad: LONCA_ROTA.orderHub, component: OrderHubEkrani, secenekler: { animation: 'slide_from_right' } },
    { ad: LONCA_ROTA.clashLobi, component: ClashLobiEkrani, secenekler: { animation: 'slide_from_right' } },
    { ad: LONCA_ROTA.clashMaci, component: ClashMacEkrani, secenekler: { animation: 'slide_from_right' } },
  ],
};
