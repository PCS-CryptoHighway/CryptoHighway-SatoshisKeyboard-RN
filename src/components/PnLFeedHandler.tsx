import { useEffect } from 'react';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import {
  emitPnlUpdate,
  emitEquityUpdate,
} from '../services/market/pnl.registry';
import { equityFromWire } from '../services/market/equity.wire';
import { canliPnlKaresiYazilir, pnlListesiFromWire } from '../services/market/pnl.wire';
import {
  WSMessageOut,
  EquityUpdatePayload,
} from '../providers/WebSocketProvider/types';

export const PnLFeedHandler = () => {
  const { subscribeMessages, sendMessage, isConnected } = useWebSocket();

  // Sunucu konusu `pcs` (wssOnline.ts allowlist). 1.3 `pnl` yolluyordu ve
  // sunucu onu tanımadığı için abonelik sessizce boşa gidiyordu.
  useEffect(() => {
    if (!isConnected) return;

    const subscribeMsg: WSMessageOut = {
      type: 'subscribe',
      payload: {
        topics: ['pcs'],
        positionIds: [],
      },
    };

    console.log('PnLFeedHandler: Subscribing...');
    sendMessage(subscribeMsg);

    return () => {
      console.log('PnLFeedHandler: Unsubscribing...');
      const unsubscribeMsg: WSMessageOut = {
        type: 'unsubscribe',
        payload: {
          topics: ['pcs'],
        },
      };
      sendMessage(unsubscribeMsg);
    };
  }, [isConnected, sendMessage]);

  useEffect(() => {
    const unsubscribe = subscribeMessages(msg => {
      if (msg.type === 'pnlUpdate') {
        // X165 (Ö6): Server alanı `pcs` (`terminal.gozcu.ts` · `wssOnline.ts`); 1.3 `pnl` okuyordu → satır hiç
        // yazılmıyordu. Okuyucu `pnl.wire.ts`; `asOf` (fiyatın anı) K3 yaşına taşınır.
        // CH_13 kapısı — ÜRÜN KURALI (DERSLER KARAR 156): yalnız SK_1 karesi yazılır. `rulesVersion`suz / CH_13
        // kare Classic satırını YAZMAZ; o satırın tek yazarı istemci kural yoludur (`useSatirPnl` → `useCalculatedPnL`).
        pnlListesiFromWire(msg.payload)
          .filter(canliPnlKaresiYazilir)
          .forEach(p => {
            emitPnlUpdate(p.positionId, p.pnl, p.asOf);
          });
      }

      if (msg.type === 'equityUpdate') {
        // Sunucu adları P1X (`equity.wire.ts`); okunamayan yük yayılmaz.
        const equity = equityFromWire(msg.payload as EquityUpdatePayload);
        if (equity) {
          emitEquityUpdate(equity);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [subscribeMessages]);

  return null;
};
