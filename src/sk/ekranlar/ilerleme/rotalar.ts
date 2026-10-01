/**
 * A-18 · İlerleme — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Dört yol, dördü de tabanda dürüst boş kökü (`YOL_TABANI`) → `devralir` yok.
 * Ekran adları `Sk<Grup><Ekran>`: bütün SK yığınlarında tek (`kayitDenetimi`).
 */
import type { SkGrupRotalari } from '../kayit';
import { StreakHubEkrani } from './StreakHubEkrani';
import { GunlukGorevEkrani } from './GunlukGorevEkrani';
import { BasarimlarEkrani } from './BasarimlarEkrani';
import { OdullerEkrani } from './OdullerEkrani';

export const ILERLEME_ROTALARI = {
  streakHub: 'SkIlerlemeStreakHub',
  dailyChallenge: 'SkIlerlemeDailyChallenge',
  achievements: 'SkIlerlemeAchievements',
  rewards: 'SkIlerlemeRewards',
} as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    streakHub: { rota: ILERLEME_ROTALARI.streakHub },
    dailyChallenge: { rota: ILERLEME_ROTALARI.dailyChallenge },
    achievements: { rota: ILERLEME_ROTALARI.achievements },
    rewards: { rota: ILERLEME_ROTALARI.rewards },
  },
  ekranlar: [
    { ad: ILERLEME_ROTALARI.streakHub, component: StreakHubEkrani, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.dailyChallenge, component: GunlukGorevEkrani, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.achievements, component: BasarimlarEkrani, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.rewards, component: OdullerEkrani, options: { animation: 'slide_from_right' } },
  ],
};
