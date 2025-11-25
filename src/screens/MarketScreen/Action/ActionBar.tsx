import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import LinearGradient from 'react-native-linear-gradient';

type ActionBarProps = {
  shortPress: () => void;
  longPress: () => void;
};

const ActionBar: React.FC<ActionBarProps> = ({ shortPress, longPress }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <View style={styles.actionBar}>
      <ActionButton
        label={t('action.short')}
        color={theme.colors.error}
        onPress={shortPress}
        align="left"
      />
      <LinearGradient
        colors={[theme.colors.error, theme.colors.primary]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[styles.actionTextWrapper, { height: '100%' }]}
      >
        <Text style={styles.actionButtonText}>{t('action.text')}</Text>
      </LinearGradient>
      <ActionButton
        label={t('action.long')}
        color={theme.colors.primary}
        onPress={longPress}
        align="right"
      />
    </View>
  );
};

export default ActionBar;

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  color: string;
  align: 'left' | 'right';
};
const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  onPress,
  color,
  align,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.actionButton,
        { backgroundColor: color },
        align === 'left' ? styles.alignLeft : styles.alignRight,
      ]}
    >
      <Text style={styles.actionButtonText}>{label}</Text>
    </Pressable>
  );
};
