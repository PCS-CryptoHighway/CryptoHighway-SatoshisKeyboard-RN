import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { IWalletPoolBalance } from '../../../../services/profile/profile.types';

interface PoolBalanceCardProps {
  poolBalance?: IWalletPoolBalance;
}

const PoolBalanceCard: React.FC<PoolBalanceCardProps> = ({ poolBalance }) => {
  if (!poolBalance) {
    return null;
  }

  const free = Number(poolBalance.usdBalance || 0);

  return (
    <View style={styles.card}>
      <Text style={styles.poolName}>{poolBalance.pool}</Text>
      <View style={styles.metricRow}>
        <Text style={styles.metricLabel}>FREE</Text>
        <Text style={styles.metricValue}>{free.toFixed(2)} USD</Text>
      </View>
    </View>
  );
};

export default PoolBalanceCard;

const styles = StyleSheet.create({
  card: {
    width: '48%',
    borderWidth: 2,
    borderColor: '#1d5f2e',
    backgroundColor: '#041108',
    padding: 12,
    marginBottom: 10,
  },
  poolName: {
    color: '#adff2f',
    fontFamily: 'monospace',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 1,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  metricLabel: {
    color: '#6aa078',
    fontFamily: 'monospace',
    fontSize: 10,
  },
  metricValue: {
    color: '#d5ffd0',
    fontFamily: 'monospace',
    fontSize: 11,
  },
});
