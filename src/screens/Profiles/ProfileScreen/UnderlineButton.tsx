import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface UnderlineButtonProps {
  text: string;
  onPress: () => void;
}

const UnderlineButton: React.FC<UnderlineButtonProps> = ({ text, onPress }) => {
  const r = useRenk();

  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Text
        style={[
          styles.text,
          {
            color: r('metin', K.white2),
          },
        ]}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
  },
  text: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    textDecorationLine: 'underline',
  },
});

export default UnderlineButton;
