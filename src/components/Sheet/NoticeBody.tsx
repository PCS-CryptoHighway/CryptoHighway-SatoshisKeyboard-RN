import React, { useEffect } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { NoticeProps } from './types';
import { SheetAPI } from '../../store/sheetStore';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

type Props = { id: string; props: NoticeProps };

export const NoticeBody: React.FC<Props> = ({ id, props }) => {
  const { theme } = useTheme();
  useEffect(() => {
    if (props.autoDismissMs && props.autoDismissMs > 0) {
      const t = setTimeout(() => SheetAPI.close(id), props.autoDismissMs);
      return () => clearTimeout(t);
    }
  }, [id, props.autoDismissMs]);

  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>{props.icon ?? <Text>✅</Text>}</View>
      {props.title ? (
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {props.title}
        </Text>
      ) : null}
      {props.message ? (
        <Text style={[styles.msg, { color: theme.colors.text.muted2 }]}>
          {props.message}
        </Text>
      ) : null}

      {props.primaryAction ? (
        <Pressable style={styles.btn} onPress={props.primaryAction.onPress}>
          <Text style={styles.btnText}>{props.primaryAction.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(32),
  },
  icon: { marginBottom: verticalScale(12) },
  title: { fontSize: moderateScale(16), fontFamily: 'DMSans-SemiBold' },
  msg: { fontSize: moderateScale(14), textAlign: 'center' },
  btn: {
    marginTop: verticalScale(10),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
    backgroundColor: '#222',
  },
  btnText: { color: 'white', fontWeight: '600' },
});
