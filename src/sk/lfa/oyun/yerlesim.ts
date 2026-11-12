/**
 * Oyun ekranının ortak ölçüleri (X114-D4-4): usta, oda ve koç aynı sayıları okur.
 *
 * · `oda` — ekran kökünün boyu (iOS `odaCercevesi`); usta bu tuvalde çizilir.
 * · `komboUstY` — sayı bloğunun tepesi, kök koordinatında (iOS `comboUstY`) = gövdenin tepesi (`govdeOlc`,
 *   lento şeridinin altı) + bloğun gövde içindeki yeri (`komboOlc`).
 * · `lentoAltY` — lento şeridinin alt çizgisi, kök koordinatında (iOS `lentoAltY`, X60-E C16); usta
 *   bu çizginin 12 pt altından asılır (`ustaUstY`). Ölçülmeden önce 0 (kökün tepesi).
 * Ölçüler yalnız yerleşim değişince yazılır (dokunuşta değil). Faz seçicisi bir dize döner:
 * abone yaprak yalnız faz DEĞİŞİNCE yeniden çizilir, kombo saydıkça çizilmez.
 */
import { create } from 'zustand';
import { selectCombo } from '../../../store/LFA/LFAStore';
import { lfaFazi, type LfaFazi } from './faz';
import { LENTO_PAYI } from './usta/olcu';

export type OdaBoyu = { w: number; h: number };

type Yerlesim = {
  oda: OdaBoyu | null;
  komboUstY: number | null;
  lentoAltY: number | null;
  govdeY: number;
  komboYerelY: number | null;
  odaOlc: (b: OdaBoyu) => void;
  komboOlc: (y: number) => void;
  govdeOlc: (y: number) => void;
  lentoOlc: (y: number) => void;
};

export const useOyunYerlesimi = create<Yerlesim>((set, get) => {
  const komboYaz = (govdeY: number, komboYerelY: number | null) => {
    const komboUstY = komboYerelY === null ? null : govdeY + komboYerelY;
    if (get().komboUstY !== komboUstY || get().govdeY !== govdeY || get().komboYerelY !== komboYerelY) {
      set({ govdeY, komboYerelY, komboUstY });
    }
  };
  return {
    oda: null,
    komboUstY: null,
    lentoAltY: null,
    govdeY: 0,
    komboYerelY: null,
    odaOlc: b => {
      const o = get().oda;
      if (!o || o.w !== b.w || o.h !== b.h) set({ oda: b });
    },
    komboOlc: y => komboYaz(get().govdeY, y),
    govdeOlc: y => komboYaz(y, get().komboYerelY),
    lentoOlc: y => {
      if (get().lentoAltY !== y) set({ lentoAltY: y });
    },
  };
});

/** Kapüşon tepesi (kök koordinatı): lentonun 12 pt altı (iOS `readerUstY = lentoAltY + 12`). */
export const ustaUstY = (lentoAltY: number | null): number => (lentoAltY ?? 0) + LENTO_PAYI;

export const selectLfaFazi = (
  s: { isOmegatsuActive: boolean; canOmegatsu: boolean; canUltimate: boolean; rawCombo: string },
): LfaFazi =>
  lfaFazi({
    isOmegatsuActive: s.isOmegatsuActive,
    canOmegatsu: s.canOmegatsu,
    canUltimate: s.canUltimate,
    kombo: selectCombo(s),
  });
