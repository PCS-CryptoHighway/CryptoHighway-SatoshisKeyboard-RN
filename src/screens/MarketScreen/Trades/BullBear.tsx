import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import styles from './styles';
import { useCloseAllPositions } from '../../../hook/market/market.hook';

const BullBear = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { closeAll, closeLong, closeShort, isClosing } = useCloseAllPositions();
  const color = theme.colors.text.muted2;

  if (isClosing) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
        }}
      >
        <ActivityIndicator size="small" color={color} />
      </View>
    );
  }

  return (
    <View style={{ flexDirection: 'row' }}>
      <Pressable style={styles.bullBearButton} onPress={closeShort}>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.close')}
        </Text>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.bear')}
        </Text>
      </Pressable>
      <Pressable style={styles.bullBearButton} onPress={closeLong}>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.close')}
        </Text>
        <Text style={[styles.bullBearText, { color }]}>
          {t('bullBear.bull')}
        </Text>
      </Pressable>
      <Pressable style={styles.bullBearButton} onPress={closeAll}>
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
