import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import LinearGradient from 'react-native-linear-gradient';

type ActionBarProps = {
  shortPress: () => void;
  longPress: () => void;
  disabled?: boolean;
  onActionPress?: () => void;
  actionDisabled?: boolean;
};

const ActionBar: React.FC<ActionBarProps> = ({
  shortPress,
  longPress,
  disabled = false,
  onActionPress,
  actionDisabled = false,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const actionIsDisabled = disabled || actionDisabled || !onActionPress;
  return (
    <View style={styles.actionBar}>
      <ActionButton
        label={t('action.short')}
        color={theme.colors.error}
        onPress={shortPress}
        disabled={disabled}
        align="left"
      />
      <Pressable
        disabled={actionIsDisabled}
        onPress={onActionPress}
        style={{ flex: 1 }}
      >
        <LinearGradient
          colors={[theme.colors.error, theme.colors.primary]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[
            styles.actionTextWrapper,
            {
              height: '100%',
              opacity: actionIsDisabled ? 0.4 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.actionButtonText,
              {
                color: actionIsDisabled ? theme.colors.text.muted2 : undefined,
              },
            ]}
          >
            {t('action.text')}
          </Text>
        </LinearGradient>
      </Pressable>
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
