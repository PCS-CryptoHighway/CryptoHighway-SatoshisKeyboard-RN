import { Image, View, Text, TouchableOpacity } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../../utils/metrics';
import { Icon } from '../../../../../../components/Icon';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { useWallet } from '../../../../../../hook/profile/profile.hook';
import { TradePairListBody } from '../../../../../../components/Sheet/TradePairListBody';
import { SheetAPI } from '../../../../../../store/sheetStore';
import { useTerminalStore, formatQuantity } from '../../../../store/terminalStore';
import { useUserItems } from '../../../../../../hook/inventory/inventory.hook';
import { useEffect, useMemo } from 'react';
import { kurEtiketi } from '../../../../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../../../../sk/para/yumusakPara';
import { p1xMetni, seciliParaDili } from '../../../../../../sk/para/sanalDolar';
import { bilinenMetin, cuzdanBakiyesi, listeMiktari } from '../../../../../../sk/sifir/yokluk';
import { useTranslation } from 'react-i18next';

/**
 * PayAsset - Kullanıcının VERDİĞİ asset'i gösterir
 * BUY modunda: Quote asset (USD veya Item)
 * SELL modunda: Base asset (Item)
 */
const PayAsset = () => {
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
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);
  const { t } = useTranslation();
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Trade mode'a göre gösterilecek asset
  const assetInfo = useMemo(() => {
    if (!selectedPair) {
      return {
        name: t('terminalPro.selectPair'),
        imageUrl: null,
        balance: '--',
      };
    }

    if (tradeMode === 'BUY') {
      // BUY modunda kota veriyoruz: yumuşak para (sanal $) ya da eşya
      if (yumusakParaMi(selectedPair.quoteAsset)) {
        const usdBalance = cuzdanBakiyesi(wallet, 'TERMINAL');
        return {
          name: kurEtiketi(selectedPair.quoteAsset),
          imageUrl: selectedPair.quoteItemImageUrl,
          // Bakiye P1X defteridir (100 P1X = $1) → `p1xMetni`, ham sayı $ diye basılmaz.
          balance: bilinenMetin(usdBalance, b => p1xMetni(b, seciliParaDili())),
        };
      } else {
        // ITEM quote - quoteItem bilgisi
        const miktar = listeMiktari(
          userItemsData?.pages,
          hasNextPage,
          item => item.itemId === selectedPair.quoteItemId,
        );
        return {
          name: kurEtiketi(selectedPair.quoteAsset, selectedPair.quoteItemName ?? 'Quote Item'),
          imageUrl: selectedPair.quoteItemImageUrl,
          balance: bilinenMetin(miktar, formatQuantity),
        };
      }
    } else {
      // SELL modunda Base asset veriyoruz
      const miktar = listeMiktari(
        userItemsData?.pages,
        hasNextPage,
        item => item.itemId === selectedPair.baseItemId,
      );
      return {
        name: selectedPair.baseItemName,
        imageUrl: selectedPair.baseItemImageUrl,
        balance: bilinenMetin(miktar, formatQuantity),
      };
    }
  }, [selectedPair, tradeMode, wallet, userItemsData, hasNextPage, t]);

  const openTradePairList = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => (
          <TradePairListBody id={id} onSelect={pair => setSelectedPair(pair)} />
        ),
      },
      {
        allowBackdropClose: true,
        snapPoints: ['90%'],
        wrapWithBase: false,
      },
    );
  };

  return (
    <TouchableOpacity style={styles.container} onPress={openTradePairList}>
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
          <Text style={[styles.balanceText, { color: r('solukIkincil', K.white40) }]}>
            {assetInfo.balance}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default PayAsset;

const useStyles = ekranStili(r => ({
  container: {
    paddingLeft: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: r('cizgi', K.white10),
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(55),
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
    fontFamily: 'Inter-SemiBold',
    marginLeft: horizontalScale(4),
  },
  assetName: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
}));
