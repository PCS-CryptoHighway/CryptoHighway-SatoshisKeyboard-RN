import React from 'react';
import { View, StyleSheet } from 'react-native';
import FilterItem from './FilterItem';
import { LastTransactionFilterType } from '../../types';
import { useTranslation } from 'react-i18next';
import { horizontalScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

type FilterProps = {
  filter: LastTransactionFilterType;
  setFilter: (filter: LastTransactionFilterType) => void;
};

const Filter = ({ filter, setFilter }: FilterProps) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <FilterItem
        icon="flash"
        title={t('lastTransaction.filter.swap')}
        focused={filter === 'swap'}
        onPress={() => setFilter('swap')}
      />
      <FilterItem
        icon="notification"
        title={t('lastTransaction.filter.limit')}
        focused={filter === 'limit'}
        onPress={() => setFilter('limit')}
      />
      <FilterItem
        icon="update"
        title={t('lastTransaction.filter.recurring')}
        focused={filter === 'recurring'}
        onPress={() => setFilter('recurring')}
      />
      <FilterItem
        title={t('lastTransaction.filter.transfers')}
        focused={filter === 'transfers'}
        onPress={() => setFilter('transfers')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    paddingVertical: verticalScale(12),
  },
});

export default Filter;
