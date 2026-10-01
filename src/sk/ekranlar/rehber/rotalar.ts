/**
 * A-23 · Rehber — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 *   tutorials  (Lessons · Pro › TUTORIALS)  → `SkRehberHub`        (iOS TutorialHubView)
 *   onboarding (çekmece ONBOARDING)         → `SkRehberOnboarding` (iOS Onboarding)
 *
 * İki yol tabanda `bos`tu → bu kayıtla gerçek ekrana açılır (27/51 → 29/49).
 * Dosya boşa dönerse iki yol kendiliğinden dürüst boş köke döner.
 *
 * Ekranlar ince sarmalayıcıdır (`createElement`, modül açılışında bileşene
 * dokunulmaz): giriş noktası `RehberHub` olursa (yol.ts → kayit.ts → burası →
 * RehberHub döngüsü) kayıt anında `undefined` bileşen yakalanamaz.
 */
import { createElement } from 'react';
import type { SkGrupRotalari } from '../kayit';
import { RehberHub } from './RehberHub';
import { Onboarding } from './Onboarding';

export const REHBER_ROTASI = 'SkRehberHub';
export const ONBOARDING_ROTASI = 'SkRehberOnboarding';

const RehberEkrani = () => createElement(RehberHub);
RehberEkrani.displayName = 'SkRehberHubEkrani';
const OnboardingEkrani = () => createElement(Onboarding);
OnboardingEkrani.displayName = 'SkRehberOnboardingEkrani';

export const rotalar: SkGrupRotalari = {
  yollar: {
    tutorials: { rota: REHBER_ROTASI },
    onboarding: { rota: ONBOARDING_ROTASI },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: REHBER_ROTASI, get component() { return RehberEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: ONBOARDING_ROTASI, get component() { return OnboardingEkrani; }, options: { animation: 'slide_from_right' } },
  ],
};
