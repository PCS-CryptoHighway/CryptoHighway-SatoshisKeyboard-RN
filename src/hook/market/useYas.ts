/**
 * X165 · KARAR 153 K3 — `asOf`un yaşını izleyen kanca. Tazeyken TEK zamanlayıcı eşiğin geçtiği ana kurulur (1 Hz
 * yayında her saniye çizim yok; tazeyken `sn` güncellenmez, gösterilmez de); bayatken ortak 1 Hz saat («N sn» büyür).
 * `asOf` yoksa saat yok, `null`.
 */
import { useEffect, useState } from 'react';
import { TAZE_MS, yasDurumu, type Yas } from '../../services/market/pnlYasi';

type Dinleyici = (simdi: number) => void;
const dinleyiciler = new Set<Dinleyici>();
let saat: ReturnType<typeof setInterval> | null = null;

/** Ortak saniye saati: bütün bayat satırlar AYNI tikte büyür; dinleyici kalmayınca durur. */
const saatAbone = (d: Dinleyici): (() => void) => {
  dinleyiciler.add(d);
  if (saat === null) {
    saat = setInterval(() => {
      const simdi = Date.now();
      dinleyiciler.forEach(f => f(simdi));
    }, 1_000);
  }
  return () => {
    dinleyiciler.delete(d);
    if (dinleyiciler.size === 0 && saat !== null) {
      clearInterval(saat);
      saat = null;
    }
  };
};

export const useYas = (asOf: number | undefined): Yas | null => {
  const [simdi, setSimdi] = useState(() => Date.now());
  const bayat = asOf !== undefined && simdi - asOf > TAZE_MS;

  useEffect(() => {
    if (asOf === undefined) return;
    const su = Date.now();
    setSimdi(su);
    if (su - asOf > TAZE_MS) return saatAbone(setSimdi);
    const z = setTimeout(() => setSimdi(Date.now()), asOf + TAZE_MS + 1 - su);
    return () => clearTimeout(z);
  }, [asOf, bayat]);

  return yasDurumu(asOf, simdi);
};
