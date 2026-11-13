/**
 * Pozisyon satırının PnL'i — TEK ev (X165 · DERSLER KARAR 153; iOS `PositionsViewModel.applyPnL` R2 emsali).
 *
 *   SK_1  → Server'ın NET değeri: REST `pnlUsd` + `pnlAsOf`, sonra WS `pnlUpdate` (`pcs`, `asOf`); ANI YENİ olan
 *           (`canliSecim`, K4/X159). İstemci HESAPLAMAZ (455: ücret, kayma, ödünç istemcide yok — brüt formül
 *           ücreti ekrandan silerdi, KARAR 10). Yaş K3: > 5 sn soluk + «son görülen · N sn».
 *   CH_13 → bugünkü yol AYNEN (`useCalculatedPnL`); yaş yok.
 * Yüzde iki yolda da `useCalculatedPnL`ün anlık yolundaki gibi teminata oranlanır (sunum, hesap değil).
 */
import { useEffect, useMemo, useState } from 'react';
import { useCalculatedPnL } from '../useCalculatedPnl';
import { sonCanliPnl, subscribePnl, type PnlData } from '../../services/market/pnl.registry';
import { asOfMs } from '../../services/market/pnl.wire';
import { canliSecim, type Yas } from '../../services/market/pnlYasi';
import { useYas } from './useYas';
import { seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';

export type SatirPnlGirdisi = {
  positionId: string;
  symbol: string;
  entryPrice: number;
  leverage: number;
  side: 'LONG' | 'SHORT';
  sizeUsd: number;
  pnlUsd: string | number;
  rulesVersion?: string | null;
  pnlAsOf?: string | null;
};

export type SatirPnl = {
  pnl: number;
  pnlPercent: number;
  formattedPercent: string;
  isProfit: boolean;
  /** Yalnız SK_1 satırında ve an biliniyorsa; değilse `null`. */
  yas: Yas | null;
};

/** Server'ın değeri (REST + canlı); SK_1 olmayan satırda dinlemez. */
const useSunucuPnl = (etkin: boolean, positionId: string, pnlUsd: string | number, pnlAsOf?: string | null) => {
  const rest = useMemo(() => ({ pnl: Number(pnlUsd) || 0, asOf: asOfMs(pnlAsOf) }), [pnlUsd, pnlAsOf]);
  const [canli, setCanli] = useState<PnlData | undefined>(() => (etkin ? sonCanliPnl(positionId) : undefined));

  useEffect(() => {
    if (!etkin || !positionId) {
      setCanli(undefined);
      return;
    }
    setCanli(sonCanliPnl(positionId));
    return subscribePnl(positionId, setCanli);
  }, [etkin, positionId]);

  return useMemo(() => canliSecim(rest, canli), [rest, canli]);
};

export const useSatirPnl = (g: SatirPnlGirdisi): SatirPnl => {
  const sk1 = g.rulesVersion === 'SK_1';
  const hesap = useCalculatedPnL(g.symbol, g.entryPrice, g.leverage, g.side, g.sizeUsd, g.pnlUsd);
  const sunucu = useSunucuPnl(sk1, g.positionId, g.pnlUsd, g.pnlAsOf);
  const yas = useYas(sk1 ? sunucu.asOf : undefined);
  const dil = seciliParaDili();

  return useMemo(() => {
    if (!sk1) return { ...hesap, yas: null };
    const margin = g.leverage ? g.sizeUsd / g.leverage : 0;
    const pnlPercent = margin !== 0 ? (sunucu.pnl / margin) * 100 : 0;
    const isProfit = sunucu.pnl >= 0;
    return {
      pnl: sunucu.pnl,
      pnlPercent,
      formattedPercent: `${isProfit ? '+' : ''}${yuzdeSabit(pnlPercent, dil)}`,
      isProfit,
      yas,
    };
  }, [sk1, hesap, sunucu, yas, g.sizeUsd, g.leverage, dil]);
};
