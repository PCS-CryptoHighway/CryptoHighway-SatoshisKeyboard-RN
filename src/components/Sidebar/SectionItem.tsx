import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon, IconName } from '../Icon';
import { COLORS } from '../../theme/colors';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import Spacer from '../Spacer';

type SectionItemProps = {
  iconName: IconName;
  label: string;
  iconColor?: string;
  onPress?: () => void;
  rightIcon?: IconName;
  rightIconColor?: string;
};

const SectionItem = ({
  iconName,
  label,
  iconColor,
  onPress,
  rightIcon,
  rightIconColor,
}: SectionItemProps) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        <Icon name={iconName} height={24} width={24} color={iconColor} />
        <Spacer width={horizontalScale(12)} />
        <Text style={styles.label}>{label}</Text>
        {rightIcon && (
          <>
            <Spacer width={horizontalScale(8)} />
            <Icon
              name={rightIcon}
              height={16}
              width={16}
              color={rightIconColor || COLORS.textMutedDark3}
            />
          </>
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
  label: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Bold',
    color: COLORS.sectionLabel,
  },
});
