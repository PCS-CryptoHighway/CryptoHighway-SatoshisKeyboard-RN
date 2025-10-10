import React, { useEffect } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { NoticeProps } from './types';
import { SheetAPI } from '../../store/sheetStore';

type Props = { id: string; props: NoticeProps };

export const NoticeBody: React.FC<Props> = ({ id, props }) => {
  useEffect(() => {
    if (props.autoDismissMs && props.autoDismissMs > 0) {
      const t = setTimeout(() => SheetAPI.close(id), props.autoDismissMs);
      return () => clearTimeout(t);
    }
  }, [id, props.autoDismissMs]);

  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>{props.icon ?? <Text>✅</Text>}</View>
      {props.title ? <Text style={styles.title}>{props.title}</Text> : null}
      <Text style={styles.msg}>{props.message}</Text>

      {props.primaryAction ? (
        <Pressable style={styles.btn} onPress={props.primaryAction.onPress}>
          <Text style={styles.btnText}>{props.primaryAction.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  icon: { marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '700' },
  msg: { fontSize: 14, textAlign: 'center' },
  btn: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#222',
  },
  btnText: { color: 'white', fontWeight: '600' },
});
