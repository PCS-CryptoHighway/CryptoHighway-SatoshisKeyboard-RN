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
import { OyunSalonuEkrani } from './OyunSalonuEkrani';
import { DojoKapisiEkrani } from './DojoKapisiEkrani';
import { DojoEviEkrani } from './DojoEviEkrani';
import { DurusOdasiEkrani } from './DurusOdasiEkrani';
import { VitrinEkrani } from './VitrinEkrani';

const ITIS = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    games: { rota: 'SkSalonOyunlar' },
    fightArena: { rota: 'SkSalonDojoKapisi' },
    dojoHome: { rota: 'SkSalonDojoEvi' },
    stanceChamber: { rota: 'SkSalonDurusOdasi' },
    showcaseManagement: { rota: 'SkSalonVitrin' },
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
