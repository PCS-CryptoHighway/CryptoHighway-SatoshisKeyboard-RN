import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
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
            title="LFA Laser Game"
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
            <Text style={styles.infoTitle}>📖 LFA Laser Game — Nasıl Oynanır?</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>🎯 Amaç</Text>
              <Text style={styles.infoCardText}>
                LFA Laser Game, lazer satın alarak otomatik combo biriktirme ve tıklama gücünü artırma üzerine kurulu gelişmiş bir idle clicker oyunudur. Combo biriktir, lazer satın al, güçlen ve OVERLOAD yaparak sanal $ kazan.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>👆 TAP — Manuel Tıklama</Text>
              <Text style={styles.infoCardText}>
                Ortadaki "THE CORE" bileşenine her tıkladığında combo sayacın baseCPT (Combo Per Tap) kadar artar. Varsayılan CPT = 1'dir. CPT tipi lazerler satın aldıkça bu değer artar. Tıklama pozisyonunda uçan rakamlar (floating text) görünür.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>🔄 CPS — Otomatik Combo</Text>
              <Text style={styles.infoCardText}>
                CPS (Combo Per Second) lazerleri satın aldığında otomatik olarak her saniye combo biriktirmeye başlarsın. Hiç tıklamasan bile combo artmaya devam eder. CPS ne kadar yüksekse o kadar hızlı kazanırsın.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>🔧 UPGRADE — Lazer Satın Al</Text>
              <Text style={styles.infoCardText}>
                Alt paneldeki "UPGRADE LASERS" butonuna bas → lazer mağazası açılır. 10 farklı lazer tier'ı mevcut. Her lazer satın aldığında maliyeti %15 artar. Combo harcayarak lazer satın alırsın — yatırım yap ki daha hızlı kazanasın.
              </Text>

              <Text style={styles.laserListTitle}>CPS Lazerleri (Otomatik):</Text>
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

              <Text style={styles.laserListTitle}>CPT Lazerleri (Tıklama):</Text>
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
              <Text style={styles.infoCardTitle}>⚡ OVERLOAD — Cash Out</Text>
              <Text style={styles.infoCardText}>
                Alt paneldeki kırmızı "OVERLOAD" butonuna 1.5 saniye basılı tut. Biriken combo + yatırım amortizasyonu hesaplanarak sanal $'a çevrilir ve cüzdanına eklenir.{'\n\n'}
                Formül: Sanal $ = (Combo + LazerYatırımı × 0.5) ÷ 1000{'\n\n'}
                OVERLOAD sonrası tüm oyun sıfırlanır — lazerler, combo, her şey. Yeni bir döngü başlar.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>🎒 LOADOUT — Item Slotları</Text>
              <Text style={styles.infoCardText}>
                3 adet item slotu mevcut. Backend'den gelen itemleri equip edebilirsin:{'\n\n'}
                🔵 Momentum Lens: Her 10 manuel combo'da +1 CPS bonus. 60 saniye etkileşim olmazsa bonus sıfırlanır.{'\n\n'}
                🟣 Prism Refractor: Tüm lazer verimliliğini 1,5x artırır (CPS ve CPT).{'\n\n'}
                🔴 Critical Overdrive: %5 şansla tıklama 10x critical hit yapar.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>💾 Offline Kazanç</Text>
              <Text style={styles.infoCardText}>
                Oyundan çıktığında CPS lazerlerinin otomatik kazancı devam eder. En fazla 8 saat offline kazanç birikir. Uygulamayı açtığında offline combo otomatik olarak eklenir. Momentum bonus offline sırasında çalışmaz.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>📊 Store: LFA3Store (LFAGameStore)</Text>
              <Text style={styles.infoCardText}>
                Bu deneyim LFA3Store (Zustand + persist) kullanır. AsyncStorage'a kaydedilir — uygulama kapatılsa bile combo, lazerler ve itemler korunur. LFA Mini ve LFA Classic ile FARKLI store kullanır, state'ler bağımsızdır.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </LFAAnimatedProvider>
  );
};

export default LFALaserScreen;
