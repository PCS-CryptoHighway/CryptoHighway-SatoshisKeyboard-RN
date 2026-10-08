import { View, Text, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { verticalScale } from '../../../../../../utils/metrics';
import { Icon } from '../../../../../../components/Icon';
import { moderateScale, horizontalScale } from '../../../../../../utils/metrics';
import { useTerminalStore, formatQuantity } from '../../../../store/terminalStore';
import { useUserItems } from '../../../../../../hook/inventory/inventory.hook';
import { useWallet } from '../../../../../../hook/profile/profile.hook';
import { useMemo } from 'react';
import {
  useMarketQuote,
  useTradePairs,
} from '../../../../../../hook/marketplace/marketplace.hook';
import { getActiveDisplayBalance } from '../../../../../../utils/balance';
import { kurEtiketi } from '../../../../../../sk/para/kurAdi';
import { seciliParaDili, yuzdeSabit } from '../../../../../../sk/sayi/sayi';

/**
 * ReceiveAsset - Kullanıcının ALDIĞI asset'i gösterir
 * BUY modunda: Base asset (Item)
 * SELL modunda: Quote asset (USD veya Item)
 */
const ReceiveAsset = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { data: wallet } = useWallet();
  const { data: userItemsData } = useUserItems();

  // Store'dan state al
  const quantity = useTerminalStore(s => s.quantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Data fetching - Live Pair Data
  const { data: allPairs } = useTradePairs();

  // Find Live Pair Data (to ensure Last Price is fresh)
  const currentPair = useMemo(() => {
    return allPairs?.find(p => p.id === selectedPair?.id) || selectedPair;
  }, [allPairs, selectedPair]);

  // Market Quote - Gerçek maliyet hesabı için
  // BUY yapıyorsak BUY, SELL yapıyorsak SELL tarafına bakacağız (ama quote cost verecek)
  const { data: quote, isLoading: quoteLoading } = useMarketQuote(
    selectedPair && quantity > 0
      ? { tradePairId: selectedPair.id, side: tradeMode, quantity }
      : null,
  );

  // Trade mode'a göre gösterilecek asset
  const assetInfo = useMemo(() => {
    if (!selectedPair) {
      return {
        name: 'ITEM',
        imageUrl: null,
        ownedBalance: 0,
      };
    }

    if (tradeMode === 'BUY') {
      // BUY modunda Base asset alıyoruz
      const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
      const userItem = userItems.find(
        item => item.itemId === selectedPair.baseItemId,
      );
      return {
        name: selectedPair.baseItemName,
        imageUrl: selectedPair.baseItemImageUrl,
        ownedBalance: userItem?.availableQuantity ?? 0,
      };
    } else {
      // SELL modunda Quote asset alıyoruz (USD veya Item)
      if (selectedPair.quoteAsset === 'USD') {
        const usdBalance = parseFloat(
          getActiveDisplayBalance(wallet, 'TERMINAL'),
        );
        return {
          name: selectedPair.quoteItemName || 'USD',
          imageUrl: selectedPair.quoteItemImageUrl,
          ownedBalance: usdBalance,
        };
      } else {
        // ITEM quote
        const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
        const userItem = userItems.find(
          item => item.itemId === selectedPair.quoteItemId,
        );
        return {
          name: selectedPair.quoteItemName ?? 'Quote Item',
          imageUrl: selectedPair.quoteItemImageUrl,
          ownedBalance: userItem?.availableQuantity ?? 0,
        };
      }
    }
  }, [selectedPair, tradeMode, wallet, userItemsData]);

  // Calculations
  const lastPrice = currentPair?.lastPrice
    ? parseFloat(currentPair.lastPrice)
    : 0;

  // Store'dan state al
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const limitPrice = useTerminalStore(s => s.limitPrice);

  // 1. Actual Cost (Limit Mode -> Limit Price * Quantity, Market Mode -> Quote API)
  const actualCost =
    activeFilter === 'time'
      ? quantity * limitPrice
      : quote?.estimatedTotal
      ? parseFloat(quote.estimatedTotal)
      : quantity * lastPrice;

  // 2. Projected Cost (LastPrice * Quantity - Market Value)
  const projectedCost = quantity * lastPrice;

  // 3. Percentage Difference
  // Market Mode: (Quote - LastPrice) / LastPrice -> Slippage/Impact
  // Limit Mode: (Limit - LastPrice) / LastPrice -> Distance from Market
  const diffPercentage =
    projectedCost > 0
      ? ((actualCost - projectedCost) / projectedCost) * 100
      : 0;

  const formattedActualCost =
    selectedPair?.quoteAsset === 'USD'
      ? actualCost.toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : `${actualCost.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}G`;

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Image
          source={{ uri: assetInfo.imageUrl || undefined }}
          style={styles.assetImage}
        />
        <View style={styles.infoContainer}>
          <View style={styles.assetNameContainer}>
            <Text style={styles.assetName}>{kurEtiketi(assetInfo.name)}</Text>
            <Icon name="check-badge" height={12} width={12} />
            <Icon name="right" height={12} width={12} color={r('metin', K.white)} />
          </View>
          <View style={styles.balanceContainer}>
            <Icon
              name="wallet"
              height={12}
              width={12}
              color={r('solukIkincil', K.white40)}
            />
            <Text style={styles.balanceText}>
              {typeof assetInfo.ownedBalance === 'number' &&
              assetInfo.name === 'USD'
                ? assetInfo.ownedBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : formatQuantity(assetInfo.ownedBalance as number)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.rightSection}>
        {/* Top Right: Actual Cost (Money I will give) */}
        <Text style={styles.quantityText}>{formattedActualCost}</Text>

        {/* Bottom Right: Actual Cost + Percentage Diff */}
        <View style={{ alignItems: 'flex-end' }}>
          {quoteLoading ? (
            <Text
              style={[styles.valueText, { color: r('solukIkincil', K.textMutedDark3) }]}
            >
              {t('common.loading')}
            </Text>
          ) : (
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Text
                style={[styles.valueText, { color: r('solukIkincil', K.textMutedDark3) }]}
              >
                {formattedActualCost}
              </Text>
              {quantity > 0 && Math.abs(diffPercentage) > 0.01 && (
                <Text
                  style={[
                    styles.valueText,
                    {
                      color:
                        diffPercentage > 0
                          ? r('kazanc', K.success)
                          : r('zarar', K.error),
                      fontSize: moderateScale(10),
                    },
                  ]}
                >
                  ({diffPercentage > 0 ? '+' : ''}
                  {yuzdeSabit(diffPercentage, seciliParaDili())})
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default ReceiveAsset;

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: r('cizgi', K.white10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: verticalScale(55),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assetImage: {
    width: horizontalScale(28),
    height: horizontalScale(28),
    borderRadius: horizontalScale(16),
  },

  infoContainer: {
    marginLeft: horizontalScale(8),
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    marginLeft: horizontalScale(4),
    color: r('solukIkincil', K.white40),
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  assetName: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  quantityText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
    textAlign: 'right',
    color: r('metin', K.white),
  },
  valueText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
}));
