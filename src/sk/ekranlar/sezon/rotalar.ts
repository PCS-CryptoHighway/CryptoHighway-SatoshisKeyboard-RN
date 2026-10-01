/**
 * Sezon grubunun rota kaydı (A-19) — A-13 kayıt kancasının biçimi
 * (ANDROID-PARITE §2: `{ yollar: Partial<Record<SkYol, SkRnHedefi>>,
 * ekranlar: {ad, component}[] }`).
 *
 * ⚠ BUGÜN KİMSE OKUMAZ: A-13 (`yol.ts` grup haritalarını tabloya bindirir,
 *   `SkNavigator` grup ekranlarını döngüyle kaydeder) birleşene dek üç yol
 *   `yol.ts`te dürüst boş kökte kalır. Bu dosya o gün tek satır değişmeden
 *   bağlanır; ortak dosyaya bu dilimden yazılmaz.
 *
 * Yollar (`SKYol`): highwayPass · liveEvents · vip. Detay (`liveEventDetail`)
 * bir `SKYol` vakası DEĞİL (iOS `Screen.liveEventDetail(code:)` argümanlı
 * Classic rota) — yalnız ekran olarak kaydedilir, takvimden itilir.
 */
import type React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { HighwayPassEkrani } from './HighwayPassEkrani';
import { EtkinlikTakvimiEkrani, ETKINLIK_DETAY_ROTASI } from './EtkinlikTakvimiEkrani';
import { EtkinlikDetayEkrani } from './EtkinlikDetayEkrani';
import { VipEkrani } from './VipEkrani';

export const SEZON_ROTALARI = {
  highwayPass: 'SkHighwayPass',
  liveEvents: 'SkLiveEvents',
  liveEventDetail: ETKINLIK_DETAY_ROTASI,
  vip: 'SkVip',
} as const;

export const sezonRotalari: {
  yollar: Partial<Record<SkYol, SkRnHedefi>>;
  ekranlar: { ad: string; component: React.ComponentType<any> }[];
} = {
  yollar: {
    highwayPass: { rota: SEZON_ROTALARI.highwayPass },
    liveEvents: { rota: SEZON_ROTALARI.liveEvents },
    vip: { rota: SEZON_ROTALARI.vip },
  },
  ekranlar: [
    { ad: SEZON_ROTALARI.highwayPass, component: HighwayPassEkrani },
    { ad: SEZON_ROTALARI.liveEvents, component: EtkinlikTakvimiEkrani },
    { ad: SEZON_ROTALARI.liveEventDetail, component: EtkinlikDetayEkrani },
    { ad: SEZON_ROTALARI.vip, component: VipEkrani },
  ],
};

export default sezonRotalari;
