import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { verticalScale } from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import { LFAAnimatedProvider } from '../../contexts/LFAAnimatedContext';
import TheCore from '../../components/LFAGame/TheCore';
import HUD from '../../components/LFAGame/HUD';
import LaserOrbit from '../../components/LFAGame/LaserOrbit';
import ControlDeck from '../../components/LFAGame/ControlDeck';
import FloatingText from '../../components/LFAGame/FloatingText';
import {
  useLFAGameStore,
  LASER_CONFIGS,
  LaserTier,
} from '../../store/LFA/LFA3Store';
import { useAutoClaimOnLeave } from '../../hook/LFA/useAutoClaimOnLeave';
import { useStyles } from './styles';

const LFALaserScreen = () => {
  const { t } = useTranslation();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const tick = useLFAGameStore(state => state.tick);

  useAutoClaimOnLeave({
    getCombo: () => useLFAGameStore.getState().combo,
  });

  // getLaserInvestment for AnimatedProvider
  const ownedLasers = useLFAGameStore(state => state.ownedLasers);
  const getLaserInvestment = useCallback(() => {
    let total = 0;
    ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as LaserTier[]).forEach(tier => {
      const count = ownedLasers[tier];
      const base = LASER_CONFIGS[tier].baseCost;
      for (let i = 0; i < count; i++) {
        total += Math.floor(base * Math.pow(1.15, i));
      }
    });
    return total;
  }, [ownedLasers]);

  // CPS tick loop
  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const animate = (time: number) => {
      if (previousTimeRef.current !== undefined) {
        const deltaTime = (time - previousTimeRef.current) / 1000;
        tick(deltaTime);
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current !== undefined) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [tick]);

  return (
    <LFAAnimatedProvider getLaserInvestment={getLaserInvestment}>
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
            title={t('lfa.laser.title')}
            onPress={() => navigation.goBack()}
          />

          {/* Game Area */}
          <View style={styles.gameArea}>
            <HUD />
            <LaserOrbit />
            <TheCore />
            <FloatingText />
          </View>

          {/* Control Deck */}
          <View style={styles.controlArea}>
            <ControlDeck />
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>{t('lfa.laser.info.title')}</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.goalTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.goalBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.tapTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.tapBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.cpsTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.cpsBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.upgradeTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.upgradeBody')}</Text>

              <Text style={styles.laserListTitle}>{t('lfa.laser.info.cpsLasersTitle')}</Text>
              {([1, 2, 3, 4, 5] as LaserTier[]).map(tier => {
                const cfg = LASER_CONFIGS[tier];
                return (
                  <View key={tier} style={styles.laserRow}>
                    <Text style={[styles.laserName, { color: cfg.color }]}>
                      {cfg.name}
                    </Text>
                    <Text style={styles.laserDetail}>
                      +{cfg.value} CPS | 💰{cfg.baseCost}
                    </Text>
                  </View>
                );
              })}

              <Text style={styles.laserListTitle}>{t('lfa.laser.info.cptLasersTitle')}</Text>
              {([6, 7, 8, 9, 10] as LaserTier[]).map(tier => {
                const cfg = LASER_CONFIGS[tier];
                return (
                  <View key={tier} style={styles.laserRow}>
                    <Text style={[styles.laserName, { color: cfg.color }]}>
                      {cfg.name}
                    </Text>
                    <Text style={styles.laserDetail}>
                      +{cfg.value} CPT | 💰{cfg.baseCost}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.overloadTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.overloadBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.loadoutTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.loadoutBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.offlineTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.offlineBody')}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>{t('lfa.laser.info.storeTitle')}</Text>
              <Text style={styles.infoCardText}>{t('lfa.laser.info.storeBody')}</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </LFAAnimatedProvider>
  );
};

export default LFALaserScreen;
