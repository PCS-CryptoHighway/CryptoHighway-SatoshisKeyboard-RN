// src/screens/Profiles/SettingsScreen/SettingsSectionItem.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  const r = useRenk();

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
            color: r('metin', K.white2),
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
              color: r('soluk', K.textMutedDark2),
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
        color={r('metin', K.white2)}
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
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(16),
    marginRight: horizontalScale(8),
  },
  iconContainer: {
    marginRight: horizontalScale(8),
  },
});

export default SettingsSectionItem;
