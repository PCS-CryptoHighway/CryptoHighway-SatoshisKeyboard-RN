/**
 * A-21 · Oyun salonu + kimlik — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 *   games              → SkSalonOyunlar     (iOS GamesHubView)        taban: boş kök
 *   fightArena         → SkSalonDojoKapisi  (iOS DojoGateView)        taban: LockScreen → DEVRALIR
 *   dojoHome           → SkSalonDojoEvi     (iOS DojoHomeView)        taban: boş kök
 *   stanceChamber      → SkSalonDurusOdasi  (iOS StanceChamberView)   taban: boş kök
 *   showcaseManagement → SkSalonVitrin      (iOS ShowcaseManagement)  taban: boş kök
 *
 * Bout ayrı rota değildir: kapının içinde tam ekran `Modal` (iOS `fullScreenCover`).
 * `fightArena`nın Classic davranışı (LockScreen) Classic kabukta aynen yaşar;
 * burada yalnız SK kabuğunun varışı değişir.
 */
import type { SkGrupRotalari } from '../kayit';
import { BOS_KOK_ROTASI } from '../kayit';
import { tmeKapisi } from './durum';
import { TRUE_MIND_CIPASI } from '../aktivite/trueMind';
import { OyunSalonuEkrani } from './OyunSalonuEkrani';
import { DojoKapisiEkrani } from './DojoKapisiEkrani';
import { DojoEviEkrani } from './DojoEviEkrani';
import { DurusOdasiEkrani } from './DurusOdasiEkrani';
import { VitrinEkrani } from './VitrinEkrani';

const ITIS = { animation: 'slide_from_right' } as const;

/**
 * TRUE MIND çipi (iOS `SKRayKoku.trueMindCipasi`, Blok 147): ayrı ekran açmaz, Activity'deki
 * karta kayar. Sistem kesin karanlıksa (son okuma `available: false`) kart yoktur → dürüst boş
 * kök; okunmadıysa Activity'ye gider (kart kendini okur, karanlıksa sıfır iz).
 */
const tmeKapali = (): boolean => tmeKapisi() === false;

export const rotalar: SkGrupRotalari = {
  yollar: {
    games: { rota: 'SkSalonOyunlar' },
    fightArena: { rota: 'SkSalonDojoKapisi' },
    dojoHome: { rota: 'SkSalonDojoEvi' },
    stanceChamber: { rota: 'SkSalonDurusOdasi' },
    showcaseManagement: { rota: 'SkSalonVitrin' },
    trueMind: {
      get rota() {
        return tmeKapali() ? BOS_KOK_ROTASI : 'Activity';
      },
      get params() {
        return tmeKapali() ? { yol: 'trueMind', durum: 'kapali' } : { cipa: TRUE_MIND_CIPASI };
      },
    },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: 'SkSalonOyunlar', get component() { return OyunSalonuEkrani; }, options: ITIS },
    { ad: 'SkSalonDojoKapisi', get component() { return DojoKapisiEkrani; }, options: ITIS },
    { ad: 'SkSalonDojoEvi', get component() { return DojoEviEkrani; }, options: ITIS },
    { ad: 'SkSalonDurusOdasi', get component() { return DurusOdasiEkrani; }, options: ITIS },
    { ad: 'SkSalonVitrin', get component() { return VitrinEkrani; }, options: ITIS },
  ],
  devralir: ['fightArena'],
};
