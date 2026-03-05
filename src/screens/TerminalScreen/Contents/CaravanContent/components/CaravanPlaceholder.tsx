import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../../../../theme/colors';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';

type CaravanPlaceholderProps = {
  title: string;
  description: string;
};

const CaravanPlaceholder = ({
  title,
  description,
}: CaravanPlaceholderProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
};

export default React.memo(CaravanPlaceholder);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(24),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
    color: COLORS.white,
    marginBottom: verticalScale(8),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white60,
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
});
