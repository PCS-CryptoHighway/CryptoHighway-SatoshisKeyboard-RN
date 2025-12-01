// src/screens/Profiles/SettingsScreen/SettingsSectionTitle.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';

interface SettingsSectionTitleProps {
  title: string;
}

const SettingsSectionTitle: React.FC<SettingsSectionTitleProps> = ({
  title,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {
            color: theme.colors.text.muted2,
          },
        ]}
      >
        {title}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginTop: verticalScale(12),
  },
  title: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
});

export default SettingsSectionTitle;
