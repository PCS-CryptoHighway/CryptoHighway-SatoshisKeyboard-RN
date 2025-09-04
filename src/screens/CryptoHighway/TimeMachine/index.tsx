import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import GradientText from '../../../components/GradientText';
import { TYPOGRAPHY } from '../../../theme/typography';
import { COLORS } from '../../../theme/colors';

const TimeMachine = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <GradientText
        style={styles.title}
        colors={[theme.colors.secondary, COLORS.white2]}
      >
        {t('timemachine.title')}
      </GradientText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-SemiBold',
  },
});
