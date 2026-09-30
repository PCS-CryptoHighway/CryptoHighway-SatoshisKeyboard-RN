import { useMemo, useCallback } from 'react';
import {
  useCaravanItems,
  useTopUps,
  usePurchase,
} from '../../../../../hook/terminal/terminal.hook';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../../../store/authStore';
import { useIAPController } from '../../../../../hook/iap/useIAPController';
import { useAdPlacementStatus } from '../../../../../hook/ads/useAdPlacementStatus';
import { useCaravanContentStore } from '../stores/caravanContent.store';
import type { CaravanTab } from '../stores/caravanContent.store';

export const useCaravanController = () => {
  const { activeTab, setActiveTab } = useCaravanContentStore();

  const {
    data: caravanItemsData,
    isLoading: isItemsLoading,
    refetch: refetchItems,
  } = useCaravanItems();
  const {
    data: goldTopUpsData,
    isLoading: isGoldLoading,
    refetch: refetchGold,
  } = useTopUps('GOLD');
  const {
    data: usdTopUpsData,
    isLoading: isUsdLoading,
    refetch: refetchUsd,
  } = useTopUps('USD');

  const purchaseMutation = usePurchase();
  const queryClient = useQueryClient();
  const uid = useAuthStore(state => state.user?.uid);
  // Reklam rayı: sunucunun bugünkü hükmü (available olmayan çizilmez).
  const { magazaRayi: adPlacements, refetch: refetchAdStatus } = useAdPlacementStatus();

  const caravanItems = useMemo(
    () => caravanItemsData?.pages.flatMap(p => p.data) ?? [],
    [caravanItemsData],
  );
  const goldTopUps = useMemo(
    () => goldTopUpsData?.pages.flatMap(p => p.data) ?? [],
    [goldTopUpsData],
  );
  const usdTopUps = useMemo(
    () => usdTopUpsData?.pages.flatMap(p => p.data) ?? [],
    [usdTopUpsData],
  );

  const productIds = useMemo(() => {
    const ids: string[] = [];
    [...caravanItems, ...goldTopUps, ...usdTopUps].forEach(item => {
      if (item.googleProductId) ids.push(item.googleProductId);
    });
    return [...new Set(ids)];
  }, [caravanItems, goldTopUps, usdTopUps]);

  const allBackendItems = useMemo(
    () => [...caravanItems, ...goldTopUps, ...usdTopUps],
    [caravanItems, goldTopUps, usdTopUps],
  );

  const { isReady, storeProducts, requestPurchase, isProcessing } =
    useIAPController({
      productIds,
      backendItems: allBackendItems,
      onBackendPurchase: purchaseMutation.mutateAsync,
    });

  const handleBuyItem = useCallback(
    (sku: string) => {
      requestPurchase(sku);
    },
    [requestPurchase],
  );

  const handleTabChange = useCallback(
    (tab: CaravanTab) => {
      setActiveTab(tab);
    },
    [setActiveTab],
  );

  const isCurrentTabLoading =
    (activeTab === 'items' && isItemsLoading) ||
    (activeTab === 'gold' && isGoldLoading) ||
    (activeTab === 'usd' && isUsdLoading);

  // SSV: ödül Google'ın sunucusundan gelir, frontend sadece cache'i yeniler.
  // Placement durumu da tazelenir: kalan hak düşer, cap dolunca kart kalkar.
  const handleAdRewarded = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['wallet', uid] });
    refetchAdStatus();
  }, [queryClient, uid, refetchAdStatus]);

  const handleRefresh = useCallback(() => {
    if (activeTab === 'items') refetchItems();
    else if (activeTab === 'gold') refetchGold();
    else refetchUsd();
  }, [activeTab, refetchItems, refetchGold, refetchUsd]);

  return {
    activeTab,
    handleTabChange,
    caravanItems,
    goldTopUps,
    usdTopUps,
    storeProducts,
    isReady,
    isProcessing,
    isCurrentTabLoading,
    handleBuyItem,
    adPlacements,
    handleAdRewarded,
    handleRefresh,
  };
};
