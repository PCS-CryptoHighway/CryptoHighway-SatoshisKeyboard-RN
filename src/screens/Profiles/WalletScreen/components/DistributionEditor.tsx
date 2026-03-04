import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DistributionDraft } from '../types';
import { WalletPool } from '../../../../services/profile/profile.types';

interface DistributionEditorProps {
  pools: WalletPool[];
  draft: DistributionDraft;
  onChange: (pool: WalletPool, delta: number) => void;
  disabled?: boolean;
}

const DistributionEditor: React.FC<DistributionEditorProps> = ({
  pools,
  draft,
  onChange,
  disabled = false,
}) => {
  return (
    <View>
      {pools.map(pool => (
        <View key={pool} style={[styles.row, disabled && styles.disabled]}>
          <Text style={styles.pool}>{pool}</Text>
          <View style={styles.controls}>
            <Pressable
              disabled={disabled}
              style={styles.button}
              onPress={() => onChange(pool, -5)}
            >
              <Text style={styles.buttonText}>-</Text>
            </Pressable>
            <Text style={styles.value}>{draft[pool] ?? 0}%</Text>
            <Pressable
              disabled={disabled}
              style={styles.button}
              onPress={() => onChange(pool, 5)}
            >
              <Text style={styles.buttonText}>+</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
};

export default DistributionEditor;

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
    borderColor: '#1d5f2e',
    backgroundColor: '#041108',
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  disabled: {
    opacity: 0.45,
  },
  pool: {
    color: '#98ea8f',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: '#2f8f49',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a2b12',
  },
  buttonText: {
    color: '#adff2f',
    fontFamily: 'monospace',
    fontSize: 16,
    fontWeight: '700',
  },
  value: {
    width: 72,
    textAlign: 'center',
    color: '#d5ffd0',
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
