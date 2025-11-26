import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import styles from './styles';

const BullBear = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const color = theme.colors.text.muted2;
  return (
    <View style={{ flexDirection: 'row' }}>
      <Pressable style={styles.bullBearButton}>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.close')}
        </Text>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.bear')}
        </Text>
      </Pressable>
      <Pressable style={styles.bullBearButton}>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.close')}
        </Text>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.bull')}
        </Text>
      </Pressable>
      <Pressable style={styles.bullBearButton}>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.close')}
        </Text>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.all')}
        </Text>
      </Pressable>
    </View>
  );
};

export default BullBear;
