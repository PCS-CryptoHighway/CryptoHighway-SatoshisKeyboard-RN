/**
 * SK PACKS'in rota kaydı — A-13 kancası için grup dosyası (ANDROID-PARITE §2).
 *
 * Biçim A-13 önerisinin aynısı: `{ yollar, ekranlar }`. Kabuk (`yol.ts` +
 * `SkNavigator`) grupları okuyup tabloya bindirdiğinde `skPacks` boş kökten
 * çıkar ve bu ekrana gider; bu dosya ortak bir satıra dokunmaz.
 *
 * ⚠ BUGÜN BAĞLI DEĞİL: A-13 (`sk-kayit`) henüz birleşmedi; `yol.ts`te
 *   `skPacks` hâlâ `{ bos, bilgi: 'packs.odds' }`. Kayıt A-13 birleşince tek
 *   satırla (grubu listeye eklemek) bağlanır — `__tests__/rotalar.test.ts`
 *   biçimi ve ekranın varlığını şimdiden ölçer.
 *
 * Dünya içi: iOS PACKS çipini dünya İÇİNDE açar (`SKRayKoku.ekranlar` ∋
 * `skPacks`). RN'de gerçek ekranı olan çipler bugün İTİLİR (A-10 bilinen
 * fark; gömme A-12'nin kanal işiyle). Gömülebilir kök hazır:
 * `dunyaIci.skPacks` = `SkPaketlerKoku` (`{ dunya, altPay }`, `SkBosKok` ile
 * aynı imza) — kabuk o kancayı açtığında ek iş yok.
 */
import type React from 'react';
import type { SkRnHedefi } from '../kabuk/yol';
import type { SkDunyaAdi, SkYol } from '../kabuk/sozlesme';
import { SkPaketlerEkrani, SkPaketlerKoku } from './SkPaketlerKoku';

export const PAKET_ROTASI = 'SkPaketler';

export type SkRotaGrubu = {
  yollar: Partial<Record<SkYol, SkRnHedefi>>;
  ekranlar: { ad: string; component: React.ComponentType<any> }[];
  /** Öneri (A-13/A-12): dünya içinde açılan yolun gömülebilir kökü. */
  dunyaIci?: Partial<Record<SkYol, React.ComponentType<{ dunya?: SkDunyaAdi; altPay?: number }>>>;
};

export const paketRotalari: SkRotaGrubu = {
  yollar: { skPacks: { rota: PAKET_ROTASI } },
  ekranlar: [{ ad: PAKET_ROTASI, component: SkPaketlerEkrani }],
  dunyaIci: { skPacks: SkPaketlerKoku },
};
