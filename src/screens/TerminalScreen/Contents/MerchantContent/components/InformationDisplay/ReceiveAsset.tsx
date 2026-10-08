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
import { useEffect, useMemo } from 'react';
import {
  useMarketQuote,
  useTradePairs,
} from '../../../../../../hook/marketplace/marketplace.hook';
import { kurEtiketi } from '../../../../../../sk/para/kurAdi';
import { kotaTutari, yumusakParaMi } from '../../../../../../sk/para/yumusakPara';
import { p1xMetni } from '../../../../../../sk/para/sanalDolar';
import { bilinenMetin, cuzdanBakiyesi, listeMiktari } from '../../../../../../sk/sifir/yokluk';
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
  const { data: userItemsData, hasNextPage, isFetchingNextPage, fetchNextPage } = useUserItems();
  // Okunamazsa 0 değil (RN-okunamaz): kalem ilk sayfada yoksa envanterin kalanı çekilir;
  // o gelene dek bakiye "—" (satır yüklenmemiş sayfada olabilir), tam liste + satır yok = 0.
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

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
        ownedBalance: undefined as number | undefined,
        yumusak: false,
      };
    }

    if (tradeMode === 'BUY') {
      // BUY modunda Base asset alıyoruz
      return {
        name: selectedPair.baseItemName,
        imageUrl: selectedPair.baseItemImageUrl,
        ownedBalance: listeMiktari(
          userItemsData?.pages,
          hasNextPage,
          item => item.itemId === selectedPair.baseItemId,
        ),
        yumusak: false,
      };
    } else {
      // SELL modunda kota alıyoruz: yumuşak para (sanal $) ya da eşya
      if (yumusakParaMi(selectedPair.quoteAsset)) {
        const usdBalance = cuzdanBakiyesi(wallet, 'TERMINAL');
        return {
          name: kurEtiketi(selectedPair.quoteAsset),
          imageUrl: selectedPair.quoteItemImageUrl,
          // Bakiye P1X defteridir → gösterimde `p1xMetni` (÷100).
          ownedBalance: usdBalance === undefined ? undefined : parseFloat(usdBalance),
          yumusak: true,
        };
      } else {
        // ITEM quote
        return {
          name: kurEtiketi(selectedPair.quoteAsset, selectedPair.quoteItemName ?? 'Quote Item'),
          imageUrl: selectedPair.quoteItemImageUrl,
          ownedBalance: listeMiktari(
            userItemsData?.pages,
            hasNextPage,
            item => item.itemId === selectedPair.quoteItemId,
          ),
          yumusak: false,
        };
      }
    }
  }, [selectedPair, tradeMode, wallet, userItemsData, hasNextPage]);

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

  // Maliyet kota birimindedir: yumuşak parada P1X → sanal $ (÷100).
  const formattedActualCost = kotaTutari(
    actualCost,
    selectedPair?.quoteAsset,
    seciliParaDili(),
    n =>
      `${n.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}G`,
  );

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
              {bilinenMetin(assetInfo.ownedBalance, b =>
                assetInfo.yumusak ? p1xMetni(b, seciliParaDili()) : formatQuantity(b),
              )}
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
