// src/screens/Profiles/SettingsScreen/SettingsSectionItem.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Right from '../../../assets/icons/right.svg';

interface SettingsSectionItemProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onPress?: () => void;
}

const SettingsSectionItem: React.FC<SettingsSectionItemProps> = ({
  title,
  subtitle,
  icon,
  onPress,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.container}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.title,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        {title}
      </Text>

      <View style={styles.spacer} />

      {subtitle && (
        <Text
          style={[
            styles.subtitle,
            {
              color: theme.colors.text.muted2,
            },
          ]}
        >
          {subtitle}
        </Text>
      )}

      {icon && <View style={styles.iconContainer}>{icon}</View>}

      <Right
        width={horizontalScale(16)}
        height={horizontalScale(16)}
        color={theme.colors.onBackground}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
  },
  title: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
  subtitle: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(16),
    marginRight: horizontalScale(8),
  },
  iconContainer: {
    marginRight: horizontalScale(8),
  },
});

export default SettingsSectionItem;
