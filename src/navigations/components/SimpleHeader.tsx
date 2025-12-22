// src/navigations/components/SimpleHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import ArrowLeft from '../../assets/icons/ArrowLeft.svg';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

const SimpleHeader: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t } = useTranslation(undefined, { keyPrefix: 'settingsScreen' });
  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + verticalScale(12),
          backgroundColor: theme.colors.background,
        },
      ]}
    >
      <View style={styles.headerRow}>
        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft
            width={horizontalScale(24)}
            height={horizontalScale(24)}
            fill={theme.colors.onBackground}
          />
        </TouchableOpacity>

        {/* Title */}
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {t('title')}
        </Text>

        {/* Spacer */}
        <View style={styles.spacer} />
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          {
            backgroundColor: theme.colors.surface,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: verticalScale(12),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(12),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(22),
    marginLeft: horizontalScale(12),
  },
  spacer: {
    flex: 1,
  },
  divider: {
    height: verticalScale(1),
  },
});

export default SimpleHeader;
