import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useWallet } from '../../../../../hook/profile/profile.hook';
import { useUserItem } from '../../../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../../../constants/items';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { formatNumberWithSeparators } from '../../../../../utils/price';
import { Icon } from '../../../../../components/Icon';
import { bilinenMetin, kalemMiktari } from '../../../../../sk/sifir/yokluk';
import { p1xMetni, seciliParaDili } from '../../../../../sk/para/sanalDolar';

const CaravanHeader = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { data: wallet } = useWallet();
  const { data: goldItem } = useUserItem(ITEM_CODES.GOLD);

  // Okunamazsa 0 değil (RN-okunamaz): cüzdan/Gold okunmadıysa "—"; Gold satırı yoksa (null) gerçek 0.
  // `usdBalance` P1X defteridir (h.34: 100 P1X = $1) → `p1xMetni`, ham sayı `$` diye basılmaz.
  const usdBalance = bilinenMetin(wallet?.usdBalance || undefined, b => p1xMetni(b, seciliParaDili()));
  const goldBalance = bilinenMetin(kalemMiktari(goldItem), formatNumberWithSeparators);

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Icon name="storefront" size={20} color={r('amber', K.secondary)} />
        <Text style={styles.title}>{t('caravan.header.title')}</Text>
      </View>
      <Text style={styles.subtitle}>{t('caravan.header.subtitle')}</Text>

      <View style={styles.balanceRow}>
        <View style={[styles.balanceChip, styles.goldChip]}>
          <Text style={styles.goldEmoji}>🏅</Text>
          <Text style={styles.goldBalance}>
            {goldBalance} GOLD
          </Text>
        </View>
        <View style={[styles.balanceChip, styles.usdChip]}>
          <Icon name="dollar" size={12} color={r('vurgu', K.cyan)} />
          <Text style={styles.usdBalance}>{usdBalance}</Text>
        </View>
      </View>
    </View>
  );
};

export default React.memo(CaravanHeader);

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(16),
    gap: verticalScale(4),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginBottom: verticalScale(2),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.textMutedDark5),
    marginBottom: verticalScale(8),
  },
  balanceRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  balanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(5),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    borderRadius: moderateScale(8),
  },
  goldChip: {
    backgroundColor: r('amber', K.secondary + '15', 0.08),
  },
  usdChip: {
    backgroundColor: r('vurgu', K.cyan + '10', 0.06),
  },
  goldEmoji: {
    fontSize: moderateScale(12),
  },
  goldBalance: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: r('amber', K.secondary),
  },
  usdBalance: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: r('vurgu', K.cyan),
  },
}));
