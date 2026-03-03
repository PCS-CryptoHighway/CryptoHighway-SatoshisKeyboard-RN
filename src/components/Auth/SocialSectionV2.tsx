import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import SocialButtonV2 from './SocialButtonV2';
import { IMAGES } from '../../constants/images';
import React from 'react';
import { horizontalScale } from '../../utils/metrics';

import { useSocialAuth } from '../../hooks/useSocialAuth';

type SocialSectionProps = {
  style?: StyleProp<ViewStyle>;
};
const SocialSection: React.FC<SocialSectionProps> = ({ style }) => {
  const { handleGoogleSignIn, loading } = useSocialAuth();

  return (
    <View style={[styles.container, style]}>
      {Platform.OS === 'ios' && (
        <SocialButtonV2 icon="apple" onPress={() => {}} />
      )}
      <SocialButtonV2 icon="google" onPress={handleGoogleSignIn} />
    </View>
  );
};

export default React.memo(SocialSection);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(27),
  },
});
