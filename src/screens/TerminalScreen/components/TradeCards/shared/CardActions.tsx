import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type ActionButton = {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'danger';
};

type CardActionsProps = {
  actions: ActionButton[];
};

const CardActions = ({ actions }: CardActionsProps) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      {actions.map((action, i) => (
        <ActionItem key={i} {...action} />
      ))}
    </View>
  );
};

const ActionItem = ({ label, onPress, variant = 'default' }: ActionButton) => {
  const styles = useStyles();
  const handlePress = useCallback(() => onPress(), [onPress]);
  const isDanger = variant === 'danger';

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.button,
        isDanger ? styles.dangerButton : styles.defaultButton,
      ]}
    >
      <Text style={[styles.buttonText, isDanger && styles.dangerText]}>
        {label}
      </Text>
    </Pressable>
  );
};

export default React.memo(CardActions);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: horizontalScale(8),
    marginTop: verticalScale(16),
  },
  button: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultButton: {
    backgroundColor: r('girdi', K.white10),
  },
  dangerButton: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  buttonText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('metin', K.white),
  },
  dangerText: {
    color: r('vurgu', K.cyan),
  },
}));
