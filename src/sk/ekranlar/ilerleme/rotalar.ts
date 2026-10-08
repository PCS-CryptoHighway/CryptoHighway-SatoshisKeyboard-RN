/**
 * A-18 · İlerleme — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Beş yol, beşi de tabanda dürüst boş kökü (`YOL_TABANI`) → `devralir` yok
 * (`skStreak` sk-rn-sk-streak ile eklendi; iOS `SKYol.skStreak`).
 * Ekran adları `Sk<Grup><Ekran>`: bütün SK yığınlarında tek (`kayitDenetimi`).
 */
import type { SkGrupRotalari } from '../kayit';
import { StreakHubEkrani } from './StreakHubEkrani';
import { GunlukGorevEkrani } from './GunlukGorevEkrani';
import { BasarimlarEkrani } from './BasarimlarEkrani';
import { OdullerEkrani } from './OdullerEkrani';
import { SkStreakEkrani } from './SkStreakEkrani';

export const ILERLEME_ROTALARI = {
  streakHub: 'SkIlerlemeStreakHub',
  dailyChallenge: 'SkIlerlemeDailyChallenge',
  achievements: 'SkIlerlemeAchievements',
  rewards: 'SkIlerlemeRewards',
  skStreak: 'SkIlerlemeSkStreak',
} as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    streakHub: { rota: ILERLEME_ROTALARI.streakHub },
    dailyChallenge: { rota: ILERLEME_ROTALARI.dailyChallenge },
    achievements: { rota: ILERLEME_ROTALARI.achievements },
    rewards: { rota: ILERLEME_ROTALARI.rewards },
    // sk-rn-sk-streak (iOS 9a1a34fe): SK › STREAK sayfası — SK 🔥 + çekmece MORE · SK STREAK.
    // CH Streak Protocol (`streakHub`) Pro rayı STREAK çipinde kalır: iki ekran, iki kapı.
    skStreak: { rota: ILERLEME_ROTALARI.skStreak },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: ILERLEME_ROTALARI.streakHub, get component() { return StreakHubEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.dailyChallenge, get component() { return GunlukGorevEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.achievements, get component() { return BasarimlarEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.rewards, get component() { return OdullerEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: ILERLEME_ROTALARI.skStreak, get component() { return SkStreakEkrani; }, options: { animation: 'slide_from_right' } },
  ],
};
