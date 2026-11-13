import { useEffect, useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  subscribeEquity,
  EquityData,
  DEFAULT_EQUITY,
} from '../services/market/pnl.registry';
import { useYas } from './market/useYas';

export const useUnrealizedPnl = () => {
  const [registryData, setRegistryData] = useState<EquityData>(DEFAULT_EQUITY);
  const queryClient = useQueryClient();
  const [hasPositions, setHasPositions] = useState(false);

  // 1. Registry Dinleyicisi (WebSocket verisi)
  useEffect(() => {
    const unsubscribe = subscribeEquity(data => {
      setRegistryData(data);
    });
    return unsubscribe;
  }, []);

  // 2. Pozisyon Kontrolü (DÜZELTİLDİ)
  useEffect(() => {
    const checkPositions = () => {
      const data = queryClient.getQueryData<any>(['market-feed', 'positions']);

      const hasActivePositions = data?.pages?.some(
        (page: any) => page.data?.length > 0,
      );

      // Gereksiz render'ı önlemek için state kontrolü
      setHasPositions(prev => {
        const newVal = !!hasActivePositions;
        return prev === newVal ? prev : newVal;
      });
    };

    // İlk açılışta kontrol et
    checkPositions();

    // Cache dinleyicisi
    const unsubscribe = queryClient.getQueryCache().subscribe(event => {
      // Sadece bizim ilgilendiğimiz query güncellendiyse işlem yap (Performans)
      const queryKey = event?.query.queryKey;
      if (
        Array.isArray(queryKey) &&
        queryKey[0] === 'market-feed' &&
        queryKey[1] === 'positions'
      ) {
        // KRİTİK DÜZELTME: setTimeout ile güncellemeyi bir sonraki tick'e atıyoruz.
        // Bu sayede "Render sırasında güncelleme" hatasından kurtuluyoruz.
        setTimeout(() => {
          checkPositions();
        }, 0);
      }
    });

    return unsubscribe;
  }, [queryClient]);

  // 3. Veriyi birleştir
  const finalData = useMemo(() => {
    if (!hasPositions) {
      return {
        ...registryData,
        unrealizedPnlUsd: '0',
        projectedUsd: '-',
        asOf: undefined,
      };
    }
    return registryData;
  }, [hasPositions, registryData]);

  // X165 · KARAR 153 K3: SK_1 gözcüsünün `asOf`u varsa yaş; CH_13 yayınında yok → sayı aynen.
  // `equityUpdate` kullanıcının TOPLAMIDIR: istemci `rulesVersion`a göre seçmez, toplamaz (KARAR 153 Ek).
  const yas = useYas(finalData.asOf);

  return { ...finalData, hasPositions, yas };
};
