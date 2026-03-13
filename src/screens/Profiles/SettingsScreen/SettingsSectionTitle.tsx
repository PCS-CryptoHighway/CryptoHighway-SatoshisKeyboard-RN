// src/screens/Profiles/SettingsScreen/SettingsSectionTitle.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { horizontalScale, moderateScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

interface SettingsSectionTitleProps {
  title: string;
}

const SettingsSectionTitle: React.FC<SettingsSectionTitleProps> = ({
  title,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingLeft: horizontalScale(12),
  },
  title: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white60,
  },
});

export default SettingsSectionTitle;
