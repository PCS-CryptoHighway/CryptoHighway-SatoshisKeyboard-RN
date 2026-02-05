import React from 'react';
import { View, StyleSheet, Image, StatusBar } from 'react-native';
import ActivityHeader from './components/ActivityHeader';
import { COLORS } from '../../theme/colors';
import { IMAGES } from '../../constants/images';
import Spacer from '../../components/Spacer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { verticalScale } from '../../utils/metrics';

const ActivityScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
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
});

export default ActivityScreen;
