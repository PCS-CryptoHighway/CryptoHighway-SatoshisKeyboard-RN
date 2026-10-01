import React from 'react';
import { Text, View } from 'react-native';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';

type PlaceholderProps = {
  title: string;
  description: string;
};

const CaravanProPlaceholder = ({ title, description }: PlaceholderProps) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
};

export default React.memo(CaravanProPlaceholder);

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    color: r('metin', K.white),
    marginBottom: verticalScale(8),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
    textAlign: 'center',
  },
}));
