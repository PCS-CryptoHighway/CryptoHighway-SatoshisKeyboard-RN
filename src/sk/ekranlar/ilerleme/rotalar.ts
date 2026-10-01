/**
 * İLERLEME grubunun rota kaydı (A-18 → A-13 kancası).
 *
 * ANDROID-PARITE §2: her dilim yalnız KENDİ `rotalar.ts`ini yazar; A-13
 * (`src/sk/kabuk/yol.ts` · `SkNavigator.tsx` · `yol.test.ts`) grupların
 * haritasını yol tablosuna bindirir ve ekranları her dünya yığınına döngüyle
 * kaydeder. Bu dosya o iki ortak dosyaya DOKUNMAZ; A-13 birleşince tek bir
 * import satırıyla bağlanır ve dört yol `bos` → `rota` olur.
 *
 * Biçim A-13 önerisinin birebiri:
 *   `{ yollar: Partial<Record<SkYol, SkRnHedefi>>, ekranlar: {ad, component}[] }`
 */
import type React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { StreakHubEkrani } from './StreakHubEkrani';
import { GunlukGorevEkrani } from './GunlukGorevEkrani';
import { BasarimlarEkrani } from './BasarimlarEkrani';
import { OdullerEkrani } from './OdullerEkrani';

/** Rota adları — `Sk` öneki: Classic'in `navigations/types.ts` adlarıyla çakışmaz. */
export const ILERLEME_ROTALARI = {
  streakHub: 'SkStreakHub',
  dailyChallenge: 'SkDailyChallenge',
  achievements: 'SkAchievements',
  rewards: 'SkRewards',
} as const satisfies Partial<Record<SkYol, string>>;

export type SkEkranKaydi = {
  ad: string;
  component: React.ComponentType<object>;
  options?: { animation?: 'slide_from_right' | 'fade' | 'default' };
};

export type SkEkranGrubu = {
  yollar: Partial<Record<SkYol, NonNullable<SkRnHedefi>>>;
  ekranlar: SkEkranKaydi[];
};

export const rotalar: SkEkranGrubu = {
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

export default rotalar;
