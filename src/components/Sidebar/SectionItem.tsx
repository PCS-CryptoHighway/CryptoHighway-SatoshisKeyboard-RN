import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon, IconName } from '../Icon';
import { COLORS } from '../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import Spacer from '../Spacer';
import { useTranslation } from 'react-i18next';

type SectionItemProps = {
  iconName: IconName;
  label: string;
  iconColor?: string;
  onPress?: () => void;
  locked?: boolean;
};

const SectionItem = ({
  iconName,
  label,
  iconColor,
  onPress,
  locked,
}: SectionItemProps) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.labelContainer}>
        <Icon name={iconName} height={24} width={24} color={iconColor} />
        <Spacer width={horizontalScale(12)} />
        <Text style={styles.label}>{label}</Text>
        <Spacer width={horizontalScale(12)} />
        {locked && (
          <View style={styles.lockContainer}>
            <Text style={styles.lockText}>{t('common.comingSoon')}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default SectionItem;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(8),
    justifyContent: 'space-between',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.white,
  },
  lockContainer: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    backgroundColor: COLORS.cyan20,
    borderRadius: moderateScale(8),
  },
  lockText: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Medium',
    color: COLORS.cyan,
  },
});
