import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { verticalScale } from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import LFA from '../../components/LFA/LFA';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useAutoClaimOnLeave } from '../../hook/LFA/useAutoClaimOnLeave';
import { useStyles } from './styles';

const LFAMiniScreen = () => {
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
          title="LFA Mini"
          onPress={() => navigation.goBack()}
        />

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Laser Focus!</Text>
          <Text style={styles.heroSubtitle}>
            Tıkla, combo biriktir, ⚡ ile claim et ve sanal $ kazan.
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
            <Text style={styles.statLabel}>CLICKS</Text>
            <Text style={styles.statValue}>{clickCount}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>📖 LFA Mini — Nasıl Oynanır?</Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>🎯 Amaç</Text>
            <Text style={styles.infoCardText}>
              LFA Mini, Activity ekranında bulunan basitleştirilmiş LFA deneyimidir. Tek amacın tıklayarak combo biriktirmek ve biriken combo'yu ⚡ claim butonu ile sanal $'a çevirmektir.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>👆 Tıklama (Click)</Text>
            <Text style={styles.infoCardText}>
              Ortadaki dairesel butona her tıkladığında combo sayacın CPC (Combo Per Click) kadar artar. Varsayılan CPC = 1'dir yani her tıklama +1 combo demektir. CPS Master item'ı equip edersen CPC dinamik olarak artabilir.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>⚡ Claim</Text>
            <Text style={styles.infoCardText}>
              Sol taraftaki ⚡ yıldırım butonuna bastığında biriken tüm combo sanal $'a çevrilir ve cüzdanına eklenir. Ultimate Master item'ı equip edilmişse sanal $ çarpılmaz; üstüne aynı yüzdeyle Gold bonusu ödenir (günde en çok 1.000 Gold). Claim sonrası combo sıfırlanır.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>🔥 CPS (Combo Per Second)</Text>
            <Text style={styles.infoCardText}>
              Fire item'ı equip edilmişse her N tıklamada (örnek: 10 tıklamada bir) CPS değerin artar. CPS, otomatik olarak her saniye combo'na eklenir — tıklamasan bile combo büyümeye devam eder.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>⏱ Idle Reset</Text>
            <Text style={styles.infoCardText}>
              100 saniye boyunca hiç tıklama yapmazsan tüm combo, CPS ve CPC sıfırlanır. Bu yüzden düzenli tıklamak önemlidir. Combo'nu kaybetmeden önce ⚡ claim yapmayı unutma!
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>🌙 Onegetsu Animasyonu</Text>
            <Text style={styles.infoCardText}>
              Claim yaptığında kısa bir "ghost fade" animasyonu oynar — bu Onegetsu göstergesidir. Claim'in başarılı olduğunu görsel olarak onaylar.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>📊 Store: LFAStore</Text>
            <Text style={styles.infoCardText}>
              Bu deneyim LFAStore (Zustand) kullanır. State persist edilmez — uygulama kapatılınca combo sıfırlanır. LFA Classic ile aynı store'u paylaşır, yani burada biriktirdiğin combo LFA Classic sayfasında da görünür.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default LFAMiniScreen;
