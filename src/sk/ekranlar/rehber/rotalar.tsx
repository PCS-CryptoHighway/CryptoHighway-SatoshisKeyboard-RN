/**
 * Rehber grubunun KAYDI (A-23 → A-13 kancası). ANDROID-PARITE §2 biçimi:
 * `{ yollar: Partial<Record<SkYol, SkRnHedefi>>, ekranlar: { ad, component }[] }`.
 *
 *   tutorials  (Lessons · Pro › TUTORIALS)  → `SkRehber`     (iOS TutorialHubView)
 *   onboarding (çekmece ONBOARDING)         → `SkOnboarding` (iOS Onboarding)
 *
 * A-13 birleşince `yol.ts` bu haritayı tabloya bindirir (iki yol `bos` → `rota`;
 * sayım 27/51 → 29/49) ve `SkNavigator` ekranları her dünya yığınına kaydeder.
 * Bu dosya ortak dosyaya YAZMAZ.
 *
 * Ekranlar ince sarmalayıcıdır: modül yüklenirken bileşene dokunulmaz, yalnız
 * çizimde — `yol.ts` ↔ rehber ekranları (`yolYurut`) arasındaki döngüsel içe
 * aktarma kayıt anında `undefined` bileşen üretemez.
 */
import React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { RehberHub } from './RehberHub';
import { Onboarding } from './Onboarding';

export const REHBER_ROTASI = 'SkRehber';
export const ONBOARDING_ROTASI = 'SkOnboarding';

const RehberEkrani: React.FC = () => <RehberHub />;
RehberEkrani.displayName = 'SkRehberEkrani';
const OnboardingEkrani: React.FC = () => <Onboarding />;
OnboardingEkrani.displayName = 'SkOnboardingEkrani';

export const rotalar: {
  yollar: Partial<Record<SkYol, SkRnHedefi>>;
  ekranlar: { ad: string; component: React.ComponentType }[];
} = {
  yollar: {
    tutorials: { rota: REHBER_ROTASI },
    onboarding: { rota: ONBOARDING_ROTASI },
  },
  ekranlar: [
    { ad: REHBER_ROTASI, component: RehberEkrani },
    { ad: ONBOARDING_ROTASI, component: OnboardingEkrani },
  ],
};

export default rotalar;
