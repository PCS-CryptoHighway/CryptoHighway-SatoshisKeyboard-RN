import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type ActionButton = {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'danger';
};

type CardActionsProps = {
  actions: ActionButton[];
};

const CardActions = ({ actions }: CardActionsProps) => (
  <View style={styles.container}>
    {actions.map((action, i) => (
      <ActionItem key={i} {...action} />
    ))}
  </View>
);

const ActionItem = ({ label, onPress, variant = 'default' }: ActionButton) => {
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

const styles = StyleSheet.create({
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
    backgroundColor: COLORS.white10,
  },
  dangerButton: {
    backgroundColor: COLORS.cyan10,
  },
  buttonText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.white,
  },
  dangerText: {
    color: COLORS.cyan,
  },
});
