import React, { useState } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { DialogProps } from './types';
import { SheetAPI } from '../../store/sheetStore';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { Button } from '../Button';
import Spacer from '../Spacer';

type Props = { id: string; props: DialogProps };

export const DialogBody: React.FC<Props> = ({ id, props }) => {
  const [busy, setBusy] = useState(false);
  const { theme } = useTheme();

  const run = (fn?: () => void | Promise<void>) => async () => {
    if (!fn || busy) return;
    try {
      setBusy(true);
      await fn();
      SheetAPI.close(id);
    } finally {
      setBusy(false);
    }
  };

  const hasSecondary = Boolean(props.secondary);

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {props.title}
      </Text>
      {props.message ? (
        <Text style={[styles.msg, { color: theme.colors.text.muted }]}>
          {props.message}
        </Text>
      ) : null}

      {hasSecondary ? (
        <View style={styles.row}>
          <View style={styles.buttonContainer}>
            {props.secondary ? (
              <Button
                label={props.secondary.label}
                filled={true}
                color={[
                  theme.colors.surfaceVariant,
                  theme.colors.onSurfaceVariant,
                ]}
                style={[styles.button]}
                onPress={run(props.secondary.onPress)}
              />
            ) : null}
          </View>
          <Spacer width={horizontalScale(40)} />
          <View style={styles.buttonContainer}>
            <Button
              label={props.primary.label}
              filled={true}
              style={[styles.button]}
              onPress={run(props.primary.onPress)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.singleRow}>
          <Button
            label={props.primary.label}
            filled={true}
            style={[styles.singleButton]}
            onPress={run(props.primary.onPress)}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingTop: verticalScale(20),
    paddingVertical: verticalScale(20),
    alignItems: 'center',
  },
  title: { fontSize: moderateScale(16), fontFamily: 'DMSans-SemiBold' },
  msg: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-SemiBold',
    marginVertical: verticalScale(22),
    textAlign: 'center',
    maxWidth: '75%',
  },
  row: {
    flexDirection: 'row',
    marginBottom: verticalScale(20),
  },
  singleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  button: {
    width: '100%',
    height: verticalScale(45),
    borderRadius: moderateScale(16),
  },
  singleButton: {
    width: '50%',
    height: verticalScale(45),
    borderRadius: moderateScale(16),
  },
  buttonContainer: {
    flex: 1,
  },
  secondary: { backgroundColor: '#eee' },
  primary: { backgroundColor: '#222' },
  secondaryText: { color: '#111', fontWeight: '600' },
  primaryText: { color: 'white', fontWeight: '700' },
});
