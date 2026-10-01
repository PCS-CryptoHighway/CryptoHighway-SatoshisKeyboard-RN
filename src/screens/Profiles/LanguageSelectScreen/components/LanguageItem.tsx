import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { moderateScale, horizontalScale, verticalScale } from '../../../../utils/metrics';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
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
  const r = useRenk();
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
              color: r('metin', K.white),
            }}
          >
            {label}
          </Text>
          <Text
            style={{
              fontSize: moderateScale(13),
              fontFamily: 'Inter-Regular',
              color: r('solukIkincil', K.white40),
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
            backgroundColor: r('girdi', K.white10),
          }}
        />
      )}
    </TouchableOpacity>
  );
};

export default LanguageItem;
