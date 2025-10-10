import React, { useState } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { DialogProps } from './types';
import { SheetAPI } from '../../store/sheetStore';

type Props = { id: string; props: DialogProps };

export const DialogBody: React.FC<Props> = ({ id, props }) => {
  const [busy, setBusy] = useState(false);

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

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{props.title}</Text>
      {props.message ? <Text style={styles.msg}>{props.message}</Text> : null}

      <View style={styles.row}>
        {props.secondary ? (
          <Pressable
            style={[styles.btn, styles.secondary]}
            onPress={run(props.secondary.onPress)}
            disabled={busy}
          >
            <Text style={styles.secondaryText}>{props.secondary.label}</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[styles.btn, styles.primary]}
          onPress={run(props.primary.onPress)}
          disabled={busy}
        >
          <Text style={styles.primaryText}>{props.primary.label}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  title: { fontSize: 16, fontWeight: '700' },
  msg: { fontSize: 14, opacity: 0.9 },
  row: { flexDirection: 'row', gap: 10, marginTop: 8 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  secondary: { backgroundColor: '#eee' },
  primary: { backgroundColor: '#222' },
  secondaryText: { color: '#111', fontWeight: '600' },
  primaryText: { color: 'white', fontWeight: '700' },
});
