import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { moderateScale, horizontalScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import TickIcon from '../../../../assets/icons/tick.svg';
import { SvgProps } from 'react-native-svg';

interface LanguageItemProps {
  FlagIcon: React.FC<SvgProps>;
  label: string;
  sublabel: string;
  isSelected: boolean;
  onPress: () => void;
}

const LanguageItem = ({
  FlagIcon,
  label,
  sublabel,
  isSelected,
  onPress,
}: LanguageItemProps) => {
  const handlePress = useCallback(() => {
    onPress();
  }, [onPress]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: verticalScale(14),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <FlagIcon width={horizontalScale(40)} height={horizontalScale(40)} />
        <View style={{ flexDirection: 'column', marginLeft: horizontalScale(14) }}>
          <Text
            style={{
              fontSize: moderateScale(15),
              fontFamily: 'Inter-SemiBold',
              color: COLORS.white,
            }}
          >
            {label}
          </Text>
          <Text
            style={{
              fontSize: moderateScale(13),
              fontFamily: 'Inter-Regular',
              color: COLORS.white40,
            }}
          >
            {sublabel}
          </Text>
        </View>
      </View>

      {isSelected ? (
        <TickIcon width={moderateScale(24)} height={moderateScale(24)} />
      ) : (
        <View
          style={{
            width: moderateScale(24),
            height: moderateScale(24),
            borderRadius: moderateScale(12),
            backgroundColor: COLORS.white10,
          }}
        />
      )}
    </TouchableOpacity>
  );
};

export default LanguageItem;
