import { useTranslation } from 'react-i18next';
import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { BAYAT_GORUNURLUK, yasSatiri } from '../../../../../../services/market/pnlYasi';
import { useUnrealizedPnl } from '../../../../../../hook/useUnrealizedPnl';
import {
  useMarketFeed,
  useCloseAllPositions,
} from '../../../../../../hook/market/market.hook';
import { IPosition } from '../../../../../../services/market/market.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../../utils/metrics';
import {
  ekranStili,
  useRenk,
  type RenkFn,
} from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { p1xIsaretli, p1xMetni, seciliParaDili } from '../../../../../../sk/para/sanalDolar';

const getPnlColor = (pnl: number, r: RenkFn) => {
  if (pnl === 0) return r('soluk', K.aFFFFFF_50);
  return pnl > 0 ? r('kazanc', K.success) : r('zarar', K.hFF3B30);
};

// uPNL equity akışından gelir ve P1X defteridir (`equity.wire.ts`; 100 P1X = $1).
const formatPnl = (pnl: number): string =>
  pnl === 0 ? p1xMetni(0, seciliParaDili()) : p1xIsaretli(pnl, seciliParaDili());

// ── Props ────────────────────────────────────────────────
interface RealizeSheetProps {
  visible: boolean;
  onClose: () => void;
}

const RealizeSheet = ({ visible, onClose }: RealizeSheetProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { unrealizedPnlUsd, yas } = useUnrealizedPnl();
  const { data: positionsData } = useMarketFeed('positions');
  const { closeAll, isClosing } = useCloseAllPositions();

  // Get open positions count
  const openCount = useMemo(() => {
    if (!positionsData?.pages) return 0;
    return positionsData.pages.reduce(
      (sum, page) => sum + (page.data as IPosition[]).length,
      0,
    );
  }, [positionsData]);

  const pnl = parseFloat(unrealizedPnlUsd) || 0;
  const pnlColor = getPnlColor(pnl, r);
  // X165 · KARAR 153 K3: SK_1 toplamı > 5 sn eskiyse soluk + «son görülen · N sn».
  const satir = yasSatiri(yas);
  const handleRealize = useCallback(() => {
    closeAll();
    // Give optimistic UI time to clear, then dismiss sheet
    setTimeout(() => {
      onClose();
    }, 500);
  }, [closeAll, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* Drag indicator */}
          <View style={styles.handle} />

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Icon */}
            <Text style={[styles.icon, { color: pnlColor }]}>♻️</Text>

            {/* Title */}
            <Text style={styles.title}>{t('realizeSheet.title')}</Text>

            {/* Info Card */}
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('realizeSheet.openPositions')}</Text>
                <Text style={styles.infoValue}>{openCount}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('realizeSheet.unrealizedPnl')}</Text>
                <View style={styles.degerSutunu}>
                  <Text
                    style={[styles.infoValue, { color: pnlColor }, satir ? styles.bayat : null]}
                    testID={satir ? 'pnl-bayat' : undefined}
                  >
                    {formatPnl(pnl)}
                  </Text>
                  {satir ? (
                    <Text style={styles.yas} numberOfLines={1} testID="pnl-yas">
                      {satir}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            {/* Explanation */}
            <Text style={styles.explanation}>
              {openCount === 1
                ? t('realizeSheet.explanationOne', { count: openCount })
                : t('realizeSheet.explanationOther', { count: openCount })}
            </Text>

            {/* Action Button */}
            <Pressable
              style={[
                styles.actionButton,
                { backgroundColor: pnlColor },
                isClosing && styles.actionButtonDisabled,
              ]}
              onPress={handleRealize}
              disabled={isClosing}
            >
              {isClosing ? (
                <ActivityIndicator color={r('metin', K.white)} />
              ) : (
                <Text style={styles.actionButtonText}>
                  {t('realizeSheet.confirm')}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default React.memo(RealizeSheet);

// ── Styles ───────────────────────────────────────────────
const useStyles = ekranStili(r => ({
  backdrop: {
    flex: 1,
    backgroundColor: r('perde', K.a000000_55),
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: r('zemin', K.black2),
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingTop: verticalScale(12),
    maxHeight: '50%',
  },
  handle: {
    width: moderateScale(40),
    height: moderateScale(4),
    borderRadius: 2,
    backgroundColor: r('cizgi', K.aFFFFFF_20),
    alignSelf: 'center',
    marginBottom: verticalScale(8),
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(36),
    gap: verticalScale(20),
  },
  icon: {
    fontSize: moderateScale(52),
    marginTop: verticalScale(8),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
  },
  infoCard: {
    backgroundColor: r('kart', K.aFFFFFF_05),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginHorizontal: horizontalScale(24),
    width: '100%',
    paddingHorizontal: horizontalScale(40),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('soluk', K.aFFFFFF_60),
  },
  infoValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: r('metin', K.white),
  },
  degerSutunu: {
    alignItems: 'flex-end',
  },
  bayat: {
    opacity: BAYAT_GORUNURLUK,
  },
  yas: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('soluk', K.aFFFFFF_50),
    marginTop: verticalScale(2),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.aFFFFFF_10),
    marginVertical: verticalScale(12),
  },
  explanation: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('soluk', K.aFFFFFF_50),
    textAlign: 'center',
    marginHorizontal: horizontalScale(32),
    lineHeight: moderateScale(20),
  },
  actionButton: {
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(14),
    marginHorizontal: horizontalScale(32),
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: horizontalScale(32),
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
  },
}));
