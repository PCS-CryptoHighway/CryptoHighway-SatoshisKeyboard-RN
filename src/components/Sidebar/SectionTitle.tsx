import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../theme/colors';
import { moderateScale, verticalScale } from '../../utils/metrics';

type SectionTitleProps = {
  title: string;
};

const SectionTitle = ({ title }: SectionTitleProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default SectionTitle;

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(8),
  },
  title: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
    color: COLORS.sectionTitle,
    textTransform: 'uppercase',
  },
});
