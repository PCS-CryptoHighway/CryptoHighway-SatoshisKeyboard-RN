import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../sk/harf/Metin';
import { buyukHarf } from '../../sk/harf/harf';
import { COLORS } from '../../theme/colors';
import { moderateScale } from '../../utils/metrics';

type SectionTitleProps = {
  title: string;
};

const SectionTitle = ({ title }: SectionTitleProps) => {
  return (
    <View>
      <Text style={styles.title}>{buyukHarf(title, 'dil')}</Text>
    </View>
  );
};

export default SectionTitle;

const styles = StyleSheet.create({
  title: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
    color: COLORS.sectionTitle,
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
  },
});
