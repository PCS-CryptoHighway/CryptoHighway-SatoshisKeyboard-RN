/**
 * Deneme sinemasının DURUMU ve TÖREN KAPISI (Blok 279 · T6; iOS ikizi Blok 269
 * `SKIlerlemeServisi.denemeGosterimi` + `SKDenemeTorenKapisi`).
 *
 * GÖSTERİM: her `/sk/path` cevabı (`['sk-path', uid]`) 268'in saf dedektöründen geçer (`gecisBul`):
 * ilk cevap HİÇBİR ŞEY göstermez (G1), sonraki cevaplarda açılım / bitiş işareti `gosterim`e yazılır.
 * Tek yuva (iOS gibi): yeni işaret bekleyeni ezer; o an AÇIK olan sinema kendi kopyasıyla sürer.
 * Kapanış yalnız gösterilen işareti söndürür (arada yenisi geldiyse onun sırası gelir).
 *
 * KAPI (`CelebrationExclusion` mekanizma 1): sinema oyuncunun istemediği anda açılır → açmadan ÖNCE
 * `otomatikSessiz()` okunur; sessizse bayrak yakılır (öteki otomatik açılışlar bekler), değilse hiçbir
 * şeye dokunulmaz ve sinema sırada bekler (gösterim kaybolmaz). Bayrak yanıkken `otomatikSessiz()`
 * false'tur → ikinci açılış yok.
 */
import { create } from 'zustand';
import { gecisBul, type DenemeAcilimi, type DenemeBitisi, type Gorulen } from './gorunum';
import { kaynakOyunSaati, type DenemeYolKaynagi } from './useDenemeYolu';
import { otomatikSessiz } from '../ekranlar/gunlukDonus/kapilar';
import { denemeToreniBayragi } from './torenBayragi';

export type DenemeGosterimi = { no: number; acilim: DenemeAcilimi | null; bitis: DenemeBitisi | null };

type DenemeToreni = {
  gorulen: Gorulen | null;
  gosterim: DenemeGosterimi | null;
  /** Son işlenen cevap (aynı cevap iki kez dedektöre girmez). */
  son: DenemeYolKaynagi | null;
  isle: (k: DenemeYolKaynagi | undefined, cihazMs: number) => void;
  /** Gösterilen işaret hâlâ yuvadaysa söndürür. */
  kapat: (no: number) => void;
  /** Oturum değişti / test. */
  sifirla: () => void;
};

let sayac = 0;

export const useDenemeToreni = create<DenemeToreni>((set, get) => ({
  gorulen: null,
  gosterim: null,
  son: null,
  isle: (k, cihazMs) => {
    if (!k || k === get().son) return;
    set({ son: k });
    // Okunamayan cevap (offline · 404) denemenin hâli hakkında bir şey söylemez: görülen korunur.
    if (k.hal.tur !== 'hazir') return;
    const g = gecisBul(get().gorulen, k.hal.veri.trial ?? null, kaynakOyunSaati(k, cihazMs));
    set({ gorulen: g.gorulen });
    if (g.acilim || g.bitis) set({ gosterim: { no: ++sayac, acilim: g.acilim, bitis: g.bitis } });
  },
  kapat: no => {
    if (get().gosterim?.no === no) set({ gosterim: null });
  },
  sifirla: () => set({ gorulen: null, gosterim: null, son: null }),
}));

export const denemeTorenKapisi = {
  /** Sessizse bayrağı yakar ve true; değilse dokunmaz ve false. */
  ac: (): boolean => {
    if (!otomatikSessiz()) return false;
    denemeToreniBayragi.yak();
    return true;
  },
  kapat: (): void => denemeToreniBayragi.sondur(),
};

/** Sessiz değilken yeniden deneme aralığı (iOS `SKDenemeToreni.dene` 2 sn). */
export const YENIDEN_DENE_MS = 2000;
