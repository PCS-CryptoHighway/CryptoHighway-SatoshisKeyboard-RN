import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import LinearGradient from 'react-native-linear-gradient';

type ActionBarProps = {
  shortPress: () => void;
  longPress: () => void;
  disabled?: boolean;
};

const ActionBar: React.FC<ActionBarProps> = ({
  shortPress,
  longPress,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <View style={styles.actionBar}>
      <ActionButton
        label={t('action.short')}
        color={theme.colors.error}
        onPress={shortPress}
        disabled={disabled}
        align="left"
      />
      <LinearGradient
        colors={[theme.colors.error, theme.colors.primary]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[
          styles.actionTextWrapper,
          { height: '100%', opacity: disabled ? 0.4 : 1 },
        ]}
      >
        <Text
          style={[
            styles.actionButtonText,
            { color: disabled ? theme.colors.text.muted2 : undefined },
          ]}
        >
          {t('action.text')}
        </Text>
      </LinearGradient>
      <ActionButton
        label={t('action.long')}
        color={theme.colors.primary}
        onPress={longPress}
        disabled={disabled}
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
  disabled?: boolean;
};
const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  onPress,
  color,
  align,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        { backgroundColor: color },
        align === 'left' ? styles.alignLeft : styles.alignRight,
        disabled ? styles.disabled : null,
      ]}
      activeOpacity={0.8}
    >
      <Text style={styles.actionButtonText}>{label}</Text>
    </TouchableOpacity>
  );
};
