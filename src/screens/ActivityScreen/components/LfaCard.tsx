import { StyleSheet, Text, View } from 'react-native';
import ActivityCard from './ActivityCard';
import LFA from '../../../components/LFA/LFA';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { moderateScale } from '../../../utils/metrics';
import { Icon } from '../../../components/Icon';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import ComboText from '../../../components/LFA/ComboText';

const LfaCard = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const combo = useLFAStore(state => state.combo);
  return (
    <ActivityCard>
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: theme.colors.onBackground }]}>
              {t('activity.lfa.title')}
            </Text>
            <Text style={[styles.click, { color: theme.colors.onBackground }]}>
              {t('activity.lfa.click')}
            </Text>
            <Icon name="punch" />
            <Icon name="pencil" height={10} width={10} />
          </View>
          <View style={styles.dollarContainer}>
            <View style={styles.dollar}>
              <Icon name="dollar" height={60} width={37.5} />
            </View>
            {combo > 0 && (
              <View style={styles.comboContainer}>
                <Text
                  style={[
                    styles.comboText,
                    { color: theme.colors.primary ?? '#0E7471' },
                  ]}
                >
                  {combo}
                </Text>
              </View>
            )}
          </View>
        </View>
        <LFA />
      </View>
    </ActivityCard>
  );
};

export default LfaCard;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  titleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
  },
  click: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  dollarContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  dollar: {
    opacity: 0.25,
  },
  comboContainer: {
    position: 'absolute',
    zIndex: 999,
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comboText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
});
