import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../theme/colors';
import { moderateScale } from '../../utils/metrics';

type SectionTitleProps = {
  title: string;
};

const SectionTitle = ({ title }: SectionTitleProps) => {
  return (
    <View>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default SectionTitle;

const styles = StyleSheet.create({
  title: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
    color: COLORS.sectionTitle,
    textTransform: 'uppercase',
  },
});
