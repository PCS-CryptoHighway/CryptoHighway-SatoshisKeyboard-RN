import { useEffect, useRef, useState } from 'react';
import { View, Image, Text, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { ekranStili, useRenk, useSkIcinde } from '../../sk/ekran/tema';
import { skDunyayaGec } from '../../sk/ekran/gezinme';
import { K } from '../../sk/ekran/klasik';
import { IMAGES } from '../../constants/images';
import Spacer from '../../components/Spacer';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import AccountInfo from './components/AccountInfo';
import PnlStats from './components/PnlStats';
import LfaCard from './components/LfaCard';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/Icon';

import { useAppNavigation } from '../../hooks/useAppNavigation';
import SignalCard from './components/SignalCard';
import CryptoMarketCard from './components/CryptoMarketCard';

import { MODULE_REGISTRY } from '../../store/moduleStore';
import { useTerminalStore } from '../TerminalScreen/store/terminalStore';
import { SlashFXContainer } from '../../components/LFA/SlashFX';
import QuestStrip from './components/QuestStrip';
import { QUEST_CIPASI } from '../../store/questStore';
import GunlukDonusKarti from './components/GunlukDonusKarti';
import KahramanKarti from './components/KahramanKarti';
import TrueMindKarti from './components/TrueMindKarti';
import EkipmanBolumu from './components/EkipmanBolumu';
import { TRUE_MIND_CIPASI } from '../../sk/ekranlar/aktivite/trueMind';
import OrderVarligiKarti from './components/EkstraKartlar/OrderVarligiKarti';
import GunlukGorevKarti from './components/EkstraKartlar/GunlukGorevKarti';
import OyunModulleriKarti from './components/EkstraKartlar/OyunModulleriKarti';
import { useGunlukDurumu } from '../../sk/ekranlar/ilerleme/durum';

const ActivityScreen: React.FC = () => {
  const r = useRenk();
  const styles = useStyles();
  // iOS W8: Daily kartının altındaki ayıraç yalnız kart gerçekten çizildiyse (aynı kaynak: görev).
  const gunlukGorevVar = useGunlukDurumu(x => x.gorev !== undefined);
  const { t } = useTranslation();
  const { navigateTo, navigation } = useAppNavigation();
  const setActiveModule = useTerminalStore(state => state.setActiveModule);
  // SK: "Signal'i/Market'i aç" niyeti DÜNYA değişimidir (iOS #42), aynı yığına itme değil.
  const sk = useSkIcinde();
  // SK çekmecesi DAILY QUESTS (iOS `SKYol.dailyQuests` → `activityCipasi = "quests"`):
  // çıpa paramı gelince şeridin yerine kay, sonra çıpayı tüket (iOS `durum.activityCipasi = nil`).
  const cipa = (useRoute().params as { cipa?: string } | undefined)?.cipa;
  const kaydirma = useRef<ScrollView>(null);
  const [seritY, setSeritY] = useState<number | null>(null);
  const [trueMindY, setTrueMindY] = useState<number | null>(null);
  useEffect(() => {
    // Çıpalar: DAILY QUESTS şeridi (iOS `SKRayKoku.dailyQuestsCipasi`) · TRUE MIND kartı
    // (iOS `SKRayKoku.trueMindCipasi`, Blok 147).
    const y = cipa === QUEST_CIPASI ? seritY : cipa === TRUE_MIND_CIPASI ? trueMindY : null;
    if (y === null) return;
    kaydirma.current?.scrollTo({ y, animated: true });
    (navigation as unknown as { setParams: (p: object) => void }).setParams({ cipa: undefined });
  }, [cipa, seritY, trueMindY, navigation]);

  const handleOpenSignal = () => {
    const config = MODULE_REGISTRY.Signal;
    if (config.state === 'locked') {
      navigateTo('LockScreen', {
        title: config.label,
        subtitle: config.lockMessage || '',
      });
      return;
    }
    setActiveModule('signal');
    if (sk) {
      skDunyayaGec(navigation, 'signal');
      return;
    }
    navigateTo('ModuleMain');
  };

  const handleOpenMarket = () => {
    const config = MODULE_REGISTRY.Market;
    if (config.state === 'locked') {
      navigateTo('LockScreen', {
        title: config.label,
        subtitle: config.lockMessage || '',
      });
      return;
    }
    if (sk) {
      skDunyayaGec(navigation, 'pro');
      return;
    }
    setActiveModule('crypto');
    navigateTo('ModuleMain');
  };

  return (
    <View
      style={[
        styles.content,
        {
          backgroundColor: r('zemin', K.surface2Active),
        },
      ]}
    >
      <Image
        source={IMAGES.activityBg}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <ScrollView
        ref={kaydirma}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(100) }}
      >
        <Spacer height={verticalScale(16)} />
        <AccountInfo />
        {/* KAHRAMAN KARTI (iOS `CharacterHeroCard`, Blok 144) — Activity'nin kalbi: iOS
            Classic sade sırasında ilk kart (True Position'dan önce); üst boşluk kartın içinde. */}
        <KahramanKarti />
        {/* TRUE MIND (iOS `TrueMindCard`, Blok 147) — kahramanın HEMEN ALTINDA (iOS sıra kararı:
            kimliğin altında "bugün ne kaldığı"). Karanlıkken sıfır iz; çıpa "trueMind" bu sarmalayıcı. */}
        <View testID="activity-truemind-cipasi" onLayout={e => setTrueMindY(e.nativeEvent.layout.y)}>
          <TrueMindKarti />
        </View>
        {/* EQUIPMENT (iOS `ActivitySectionLabel` + `LFAEquipmentSection` + `LFABadgeSection`, Blok 147). */}
        <EkipmanBolumu />
        <Spacer height={verticalScale(36)} />
        <PnlStats />
        <Spacer height={verticalScale(12)} />
        {/* DAILY RETURN (iOS `DailyReturnActivityCard`, Blok 100): kendi kapısı — kapalıyken
            sıfır iz; üst boşluk kartın içinde (karanlıkta hayalet boşluk kalmaz). */}
        <GunlukDonusKarti />
        {/* DAILY QUESTS (iOS `QuestStripView`, Daily Return'ün hemen ardı).
            Kapalıyken sıfır iz: alt boşluk şeridin içinde. Çıpa "quests" = bu sarmalayıcı. */}
        <View testID="activity-quest-cipasi" onLayout={e => setSeritY(e.nativeEvent.layout.y)}>
          <QuestStrip />
        </View>
        {/* EXTRAS (iOS `ActivityExtrasNavSection`, Blok 158): ORDER PRESENCE → DAILY CHALLENGE (+ ayıraç,
            yalnız görev okunduysa — kart kendi kapısıyla sıfır iz) → … → GAME MODULES (son kart). */}
        <OrderVarligiKarti />
        <GunlukGorevKarti />
        {gunlukGorevVar ? <View testID="activity-gunluk-ayirac" style={styles.ayirac} /> : null}
        <LfaCard />
        <Spacer height={verticalScale(12)} />
        {/* LFA Experience Selector */}
        <View style={styles.lfaButtons}>
          <Text
            style={styles.lfaBtn}
            onPress={() => navigateTo('LFAMiniScreen')}
          >
            {t('lfa.card.miniButton')}
          </Text>
          <Text
            style={styles.lfaBtn}
            onPress={() => navigateTo('LFA')}
          >
            {t('lfa.card.classicButton')}
          </Text>
          <Text
            style={styles.lfaBtn}
            onPress={() => navigateTo('LFALaserScreen')}
          >
            {t('lfa.card.laserButton')}
          </Text>
        </View>
        <Spacer height={verticalScale(20)} />
        <SignalCard onPress={handleOpenSignal} />
        <Spacer height={verticalScale(20)} />
        <CryptoMarketCard onPress={handleOpenMarket} />
        <OyunModulleriKarti />

      </ScrollView>

      {/* ── Slash FX ─────────────────────────────────────── */}
      <SlashFXContainer />
      {/* Daily Return sahnesi kökte (`GunlukDonusKoku`, Blok 115); kart yalnız sunum ister. */}
    </View>
  );
};

const useStyles = ekranStili(r => ({
  content: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: undefined,
    aspectRatio: 1,
  },
  ayirac: {
    height: 1,
    marginTop: verticalScale(12),
    marginHorizontal: horizontalScale(16),
    backgroundColor: r('metin', K.white, 0.05),
  },
  lfaButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: horizontalScale(16),
    gap: horizontalScale(8),
  },
  lfaBtn: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: r('metin', K.white),
    backgroundColor: r('girdi', K.h00000044),
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    overflow: 'hidden',
  },
}));

export default ActivityScreen;
