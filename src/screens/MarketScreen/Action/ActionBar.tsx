import { View, TouchableOpacity } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import useStyles from './styles';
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
  const r = useRenk();
  const styles = useStyles();
  const actionIsDisabled = disabled || actionDisabled || !onActionPress;
  return (
    <View style={styles.actionBar}>
      <ActionButton
        label={t('action.long')}
        color={r('kazanc', K.cyan)}
        onPress={longPress}
        disabled={disabled}
        align="left"
      />
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={actionIsDisabled}
        onPress={onActionPress}
        style={{ flex: 1 }}
      >
        <LinearGradient
          colors={[r('kazanc', K.cyan), r('zarar', K.secondary)]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[
            styles.actionTextWrapper,
            {
              height: '100%',
            },
          ]}
        >
          <Text style={[styles.actionButtonText]}>{t('action.text')}</Text>
        </LinearGradient>
      </TouchableOpacity>
      <ActionButton
        label={t('action.short')}
        color={r('zarar', K.secondary)}
        onPress={shortPress}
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
  const styles = useStyles();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        { backgroundColor: color },
        align === 'left' ? styles.alignLeft : styles.alignRight,
      ]}
      activeOpacity={0.8}
    >
      <Text style={styles.actionButtonText}>{label}</Text>
    </TouchableOpacity>
  );
};
