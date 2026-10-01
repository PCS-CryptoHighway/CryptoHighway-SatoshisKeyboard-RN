/**
 * A-17 · Defterler — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Altı yol, altı ekran (iOS `MainFlowRouter.destinationView`):
 *   honestPart        → THE PROVING        (`ProvingLedgerView`)
 *   dayLedger         → DAY LEDGER         (`DayLedgerView`)
 *   recordHall        → RECORD HALL        (`RecordHallView`)
 *   kazanimDolabi     → LOCKER             (`KazanimDolabiView`)
 *   kazanimSicili     → PROOF SHELF        (`KazanimSiciliView`)
 *   kanitKozmetikleri → PROOF SKINS        (`KanitKozmetikleriView`)
 * Hepsi İTİLEN okuma yüzeyi (iOS'ta da `push`); kendi geri tuşları var.
 */
import type { SkGrupRotalari } from '../kayit';
import { ProvingEkrani } from './proving/ProvingEkrani';
import { GunDefteriEkrani } from './gunDefteri/GunDefteriEkrani';
import { DolapEkrani } from './dolap/DolapEkrani';
import { KayitSalonuEkrani } from './kayitSalonu/KayitSalonuEkrani';
import { SicilEkrani } from './sicil/SicilEkrani';
import { KanitEkrani } from './kanit/KanitEkrani';

const itilen = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    honestPart: { rota: 'SkDefterlerProving' },
    dayLedger: { rota: 'SkDefterlerGunDefteri' },
    recordHall: { rota: 'SkDefterlerKayitSalonu' },
    kazanimDolabi: { rota: 'SkDefterlerDolap' },
    kazanimSicili: { rota: 'SkDefterlerSicil' },
    kanitKozmetikleri: { rota: 'SkDefterlerKanit' },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: 'SkDefterlerProving', get component() { return ProvingEkrani; }, options: itilen },
    { ad: 'SkDefterlerGunDefteri', get component() { return GunDefteriEkrani; }, options: itilen },
    { ad: 'SkDefterlerKayitSalonu', get component() { return KayitSalonuEkrani; }, options: itilen },
    { ad: 'SkDefterlerDolap', get component() { return DolapEkrani; }, options: itilen },
    { ad: 'SkDefterlerSicil', get component() { return SicilEkrani; }, options: itilen },
    { ad: 'SkDefterlerKanit', get component() { return KanitEkrani; }, options: itilen },
  ],
};
