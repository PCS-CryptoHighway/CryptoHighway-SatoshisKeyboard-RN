/**
 * A-25 · Piyasa — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * Ekranlar `src/sk/piyasa/**`te (iOS `SKManipulationEkrani` ·
 * `SKTokenLaunchEkrani`); burası yalnız iki tabanda-boş yolu onlara açar.
 * İkisi de İTİLEN ekran (kendi başlığı + geri); dünya içinde açmak A-12'nin
 * kaydırma kanalı işiyle (ekranlar `dunya` alır).
 */
import type { SkGrupRotalari } from '../kayit';
import { ManipulationEkrani } from '../../piyasa/ManipulationEkrani';
import { TokenLaunchEkrani } from '../../piyasa/TokenLaunchEkrani';

export const rotalar: SkGrupRotalari = {
  yollar: {
    manipulation: { rota: 'SkPiyasaManipulation' },
    tokenLaunch: { rota: 'SkPiyasaTokenLaunch' },
  },
  ekranlar: [
    { ad: 'SkPiyasaManipulation', component: ManipulationEkrani, options: { animation: 'slide_from_right' } },
    { ad: 'SkPiyasaTokenLaunch', component: TokenLaunchEkrani, options: { animation: 'slide_from_right' } },
  ],
};
