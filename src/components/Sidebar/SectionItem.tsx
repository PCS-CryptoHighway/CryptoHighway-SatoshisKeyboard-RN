import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Icon, IconName } from '../Icon';
import { COLORS } from '../../theme/colors';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import Spacer from '../Spacer';

type SectionItemProps = {
  iconName: IconName;
  label: string;
  iconColor?: string;
  onPress?: () => void;
};

const SectionItem = ({
  iconName,
  label,
  iconColor,
  onPress,
}: SectionItemProps) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Icon name={iconName} height={24} width={24} color={iconColor} />
      <Spacer width={horizontalScale(12)} />
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
};

export default SectionItem;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(8),
  },
  label: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Bold',
    color: COLORS.sectionLabel,
  },
});
