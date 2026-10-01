/**
 * SEFER + HUNT grubunun rota kaydı (A-22 → A-13 kancası).
 *
 * Biçim ANDROID-PARITE §2'nin önerdiği grup dosyası:
 *   `{ yollar: Partial<Record<SkYol, SkRnHedefi>>, ekranlar: {ad, component}[] }`
 * A-13 birleşince `yol.ts` bu haritayı tabloya bindirir (`sefer` · `hunt`:
 * `bos` → `rota`) ve `SkNavigator` `ekranlar`ı her dünya yığınına döngüyle
 * kaydeder. O güne dek bu dosya ORTAK satıra dokunmaz: iki yol `yol.ts`te
 * dürüst boş kök olarak kalır (A-13'ten önce birleşirse davranış değişmez).
 *
 * Giriş noktaları (iOS `SKRayKoku` · ANDROID-PARITE §1.3 #67–68):
 *   Pro › SEFER (`sefer`) · Pro › HUNT (`hunt`).
 */
import type React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { SEFER_ROTASI, SeferEkrani } from './SeferEkrani';
import { HUNT_ROTASI, HuntEkrani } from './HuntEkrani';

export type SkEkranKaydi = { ad: string; component: React.ComponentType<any> };
export type SkRotaGrubu = {
  yollar: Partial<Record<SkYol, NonNullable<SkRnHedefi>>>;
  ekranlar: SkEkranKaydi[];
};

export const seferRotalari: SkRotaGrubu = {
  yollar: {
    sefer: { rota: SEFER_ROTASI },
    hunt: { rota: HUNT_ROTASI },
  },
  ekranlar: [
    { ad: SEFER_ROTASI, component: SeferEkrani },
    { ad: HUNT_ROTASI, component: HuntEkrani },
  ],
};

export default seferRotalari;
