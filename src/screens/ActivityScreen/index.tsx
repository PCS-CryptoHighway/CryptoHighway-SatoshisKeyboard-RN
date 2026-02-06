import React from 'react';
import { View, StyleSheet, Image, StatusBar, Text } from 'react-native';
import ActivityHeader from './components/ActivityHeader';
import { COLORS } from '../../theme/colors';
import { IMAGES } from '../../constants/images';
import Spacer from '../../components/Spacer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const ActivityScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { navigateTo } = useAppNavigation();
  return (
    <View style={[styles.content, { backgroundColor: COLORS.surface2Active }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Image
        source={IMAGES.activityBg}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <Spacer height={verticalScale(insets.top)} />
      <ActivityHeader />
      <Spacer height={verticalScale(24)} />
      <AccountInfo />
      <Spacer height={verticalScale(36)} />
      <PnlStats />
      <Spacer height={verticalScale(12)} />
      <LfaCard />
      <View style={styles.openLfa}>
        <Text onPress={() => {}} style={styles.openLfaText}>
          {t('activity.openLfa')}
        </Text>
        <Icon name="right" height={16} width={16} color={COLORS.white} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    aspectRatio: 1, // Görselin gerçek aspect ratio'suna göre ayarla
  },
  openLfa: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(12),
    flexDirection: 'row',
    gap: horizontalScale(4),
  },
  openLfaText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white,
  },
});

export default ActivityScreen;
