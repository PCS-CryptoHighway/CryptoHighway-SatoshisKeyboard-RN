import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { moderateScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

const Title = () => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('activity.title')}</Text>
      <Text style={styles.subtitle}>{t('activity.subtitle')}</Text>
    </View>
  );
};

export default Title;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: moderateScale(32),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.white3,
  },
  subtitle: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
    color: COLORS.textMutedDark4,
  },
});
