// src/screens/Profiles/AccountInfoScreen/AccountInfoItem.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface AccountInfoItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  buttonIcon?: React.ReactNode;
  onPress?: () => void;
}

const AccountInfoItem: React.FC<AccountInfoItemProps> = ({
  icon,
  title,
  subtitle,
  buttonIcon,
  onPress,
}) => {
  const r = useRenk();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.container}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>{icon}</View>

        {/* Title */}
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

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Subtitle */}
        {subtitle && (
          <Text
            style={[
              styles.subtitle,
              {
                color: r('metin', K.white2),
              },
            ]}
          >
            {subtitle}
          </Text>
        )}

        {/* Button Icon */}
        {buttonIcon && <View style={styles.buttonIcon}>{buttonIcon}</View>}
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          {
            backgroundColor: r('cizgi', K.textMutedDark2),
          },
        ]}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(8),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: horizontalScale(12),
  },
  title: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginRight: horizontalScale(8),
  },
  buttonIcon: {
    marginLeft: horizontalScale(4),
  },
  divider: {
    height: 1,
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(8),
  },
});

export default AccountInfoItem;
