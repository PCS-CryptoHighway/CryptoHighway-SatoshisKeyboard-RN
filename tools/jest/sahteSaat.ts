/**
 * Testler için sahte saat (A-8) — `Saat` sözleşmesi (`cekirdek/zamanlayici.ts`)
 * + aynı saate bağlı `uyku`. Zaman yalnız `ilerle` ile akar; her zamanlayıcı
 * kendi anında koşar, aralarda bekleyen Promise'ler boşaltılır. Böylece
 * "N ms sonra" iddiası ÖLÇÜLÜR (gerçek saat gecikmesi yok).
 */
import type { Saat } from '../../src/sk/uyanis/cekirdek/zamanlayici';

export type SahteSaat = Saat & {
  ilerle: (ms: number) => void;
  ilerleAsync: (ms: number) => Promise<void>;
  uyku: (ms: number) => Promise<void>;
};

const bosalt = () => new Promise<void>(r => setImmediate(r));

export const sahteSaat = (baslangic = 0): SahteSaat => {
  let t = baslangic;
  let isler: Array<{ an: number; fn: () => void; id: number }> = [];
  let n = 0;
  const kur = (fn: () => void, ms: number) => {
    const id = ++n;
    isler.push({ an: t + Math.max(0, ms), fn, id });
    return id;
  };
  const siradaki = (hedef: number) => {
    isler.sort((a, b) => a.an - b.an || a.id - b.id);
    const i = isler[0];
    if (!i || i.an > hedef) return null;
    isler.shift();
    return i;
  };
  return {
    simdi: () => t,
    kur,
    sil: id => {
      isler = isler.filter(i => i.id !== id);
    },
    uyku: ms => new Promise<void>(r => kur(r, ms)),
    ilerle: ms => {
      const hedef = t + ms;
      for (let i = siradaki(hedef); i; i = siradaki(hedef)) {
        t = i.an;
        i.fn();
      }
      t = hedef;
    },
    ilerleAsync: async ms => {
      const hedef = t + ms;
      await bosalt();
      for (let i = siradaki(hedef); i; i = siradaki(hedef)) {
        t = i.an;
        i.fn();
        await bosalt();
      }
      t = hedef;
      await bosalt();
    },
  };
};
