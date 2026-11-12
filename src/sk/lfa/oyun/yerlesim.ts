/**
 * Oyun ekranının ortak ölçüleri (X114-D4-4): usta, oda ve koç aynı sayıları okur.
 *
 * · `oda` — ekran kökünün boyu (iOS `odaCercevesi`); usta bu tuvalde çizilir.
 * · `komboUstY` — sayı bloğunun tepesi, kök koordinatında (iOS `comboUstY`).
 * Ölçüler yalnız yerleşim değişince yazılır (dokunuşta değil). Faz seçicisi bir dize döner:
 * abone yaprak yalnız faz DEĞİŞİNCE yeniden çizilir, kombo saydıkça çizilmez.
 */
import { create } from 'zustand';
import { selectCombo } from '../../../store/LFA/LFAStore';
import { lfaFazi, type LfaFazi } from './faz';

export type OdaBoyu = { w: number; h: number };

type Yerlesim = {
  oda: OdaBoyu | null;
  komboUstY: number | null;
  odaOlc: (b: OdaBoyu) => void;
  komboOlc: (y: number) => void;
};

export const useOyunYerlesimi = create<Yerlesim>((set, get) => ({
  oda: null,
  komboUstY: null,
  odaOlc: b => {
    const o = get().oda;
    if (!o || o.w !== b.w || o.h !== b.h) set({ oda: b });
  },
  komboOlc: y => {
    if (get().komboUstY !== y) set({ komboUstY: y });
  },
}));

export const selectLfaFazi = (
  s: { isOmegatsuActive: boolean; canOmegatsu: boolean; canUltimate: boolean; rawCombo: string },
): LfaFazi =>
  lfaFazi({
    isOmegatsuActive: s.isOmegatsuActive,
    canOmegatsu: s.canOmegatsu,
    canUltimate: s.canUltimate,
    kombo: selectCombo(s),
  });
