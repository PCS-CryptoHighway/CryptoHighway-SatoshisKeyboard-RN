import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { verticalScale } from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import LFA from '../../components/LFA/LFA';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useAutoClaimOnLeave } from '../../hook/LFA/useAutoClaimOnLeave';
import { useStyles } from './styles';

const LFAMiniScreen = () => {
  const { t } = useTranslation();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const combo = useLFAStore(state => state.combo);

  useAutoClaimOnLeave({
    getCombo: () => useLFAStore.getState().combo,
  });
  const cps = useLFAStore(state => state.cps);
  const cpc = useLFAStore(state => state.cpc);
  const clickCount = useLFAStore(state => state.clickCount);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + verticalScale(8),
            paddingBottom: insets.bottom + verticalScale(40),
          },
        ]}
      >
        <BackHeader
          title={t('lfa.mini.title')}
          onPress={() => navigation.goBack()}
        />

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>{t('lfa.card.laserFocus')}</Text>
          <Text style={styles.heroSubtitle}>
            {t('lfa.mini.heroSubtitle')}
          </Text>

          {/* Combo Display */}
          <View style={styles.comboDisplay}>
            <Text style={styles.comboLabel}>COMBO</Text>
            <Text style={styles.comboValue}>
              {Math.floor(combo).toLocaleString()}
              <Text style={styles.comboSuffix}>X</Text>
            </Text>
          </View>

          {/* LFA Component */}
          <View style={styles.lfaContainer}>
            <LFA />
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CPS</Text>
            <Text style={styles.statValue}>{cps.toFixed(1)}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CPC</Text>
            <Text style={styles.statValue}>{cpc.toFixed(1)}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t('lfa.mini.clicks')}</Text>
            <Text style={styles.statValue}>{clickCount}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>{t('lfa.mini.info.title')}</Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.goalTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.goalBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.clickTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.clickBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.claimTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.claimBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.cpsTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.cpsBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.idleTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.idleBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.onegetsuTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.onegetsuBody')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t('lfa.mini.info.storeTitle')}</Text>
            <Text style={styles.infoCardText}>{t('lfa.mini.info.storeBody')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default LFAMiniScreen;
