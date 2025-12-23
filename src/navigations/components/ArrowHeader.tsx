// src/navigations/components/ArrowHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import ArrowLeft from '../../assets/icons/ArrowLeft.svg';
import UserCircleGear from '../../assets/icons/UserCircleGear.svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../types';
import LogoutSheet from '../../components/Sheet/LogoutSheet';
import { SheetAPI } from '../../store/sheetStore';
import { useTranslation } from 'react-i18next';

const ArrowHeader: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t } = useTranslation(undefined, { keyPrefix: 'routeTitle' });
  const handleBack = () => {
    navigation.goBack();
  };

  const handleShowLogoutSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <LogoutSheet id={id} />,
      },
      {
        snapPoints: ['30%'],
        allowBackdropClose: true,
        initialSnapIndex: 0,
      },
    );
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
          {t('accountInfo', 'Account Info')}
        </Text>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Action Button */}
        <TouchableOpacity
          onPress={handleShowLogoutSheet}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <UserCircleGear
            width={horizontalScale(24)}
            height={horizontalScale(24)}
            fill={theme.colors.onBackground}
          />
        </TouchableOpacity>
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

export default ArrowHeader;
