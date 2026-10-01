/**
 * A-19 · Sezon + etkinlik + VIP — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Yollar (`SKYol`, ANDROID-PARITE §3 A-19): highwayPass · liveEvents · vip —
 * üçü de tabanda `bos`, `devralir` gerekmez. Detay (`liveEventDetail`) bir
 * `SKYol` vakası DEĞİL (iOS `Screen.liveEventDetail(code:)` argümanlı rota):
 * yolsuz iç ekran olarak kaydedilir, takvimden `{ code }` ile itilir.
 */
import type { SkGrupRotalari } from '../kayit';
import { HighwayPassEkrani } from './HighwayPassEkrani';
import { EtkinlikTakvimiEkrani, ETKINLIK_DETAY_ROTASI } from './EtkinlikTakvimiEkrani';
import { EtkinlikDetayEkrani } from './EtkinlikDetayEkrani';
import { VipEkrani } from './VipEkrani';

export const SEZON_ROTALARI = {
  highwayPass: 'SkSezonHighwayPass',
  liveEvents: 'SkSezonLiveEvents',
  liveEventDetail: ETKINLIK_DETAY_ROTASI,
  vip: 'SkSezonVip',
} as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    highwayPass: { rota: SEZON_ROTALARI.highwayPass },
    liveEvents: { rota: SEZON_ROTALARI.liveEvents },
    vip: { rota: SEZON_ROTALARI.vip },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: SEZON_ROTALARI.highwayPass, get component() { return HighwayPassEkrani; } },
    { ad: SEZON_ROTALARI.liveEvents, get component() { return EtkinlikTakvimiEkrani; } },
    { ad: SEZON_ROTALARI.liveEventDetail, get component() { return EtkinlikDetayEkrani; } },
    { ad: SEZON_ROTALARI.vip, get component() { return VipEkrani; } },
  ],
};
