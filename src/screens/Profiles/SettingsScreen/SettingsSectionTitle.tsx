// src/screens/Profiles/SettingsScreen/SettingsSectionTitle.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { horizontalScale, moderateScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

interface SettingsSectionTitleProps {
  title: string;
}

const SettingsSectionTitle: React.FC<SettingsSectionTitleProps> = ({
  title,
}) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    paddingLeft: horizontalScale(12),
  },
  title: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('soluk', K.white60),
  },
}));

export default SettingsSectionTitle;
