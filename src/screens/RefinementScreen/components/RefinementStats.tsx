import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../styles';
import { RefinementPreview } from '../../../services/refinement/refinement.types';
import { useTranslation } from 'react-i18next';

interface Props {
  preview: RefinementPreview | null;
  isLoading: boolean;
}

const RefinementStats: React.FC<Props> = ({ preview, isLoading }) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsLabel}>
          {t('refinement.loading', 'Loading preview...')}
        </Text>
      </View>
    );
  }

  if (!preview) {
    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsLabel}>
          {t(
            'refinement.selectItemDesc',
            'Select an item and drag it to the anvil to see refinement details.',
          )}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.statsContainer}>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>{t('refinement.level', 'Level')}</Text>
        <Text style={styles.statsValue}>
          +{preview.currentLevel} →{' '}
          <Text style={styles.statsValueHighlight}>+{preview.nextLevel}</Text>
        </Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>
          {t('refinement.chance', 'Success Chance')}
        </Text>
        <Text style={styles.statsValue}>{preview.baseChance}%</Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>
          {t('refinement.costUsd', 'Cost (USD)')}
        </Text>
        <Text style={styles.statsValue}>${preview.usdCost}</Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>
          {t('refinement.costGold', 'Cost (Gold)')}
        </Text>
        <Text style={styles.statsValue}>{preview.goldCost} Gold</Text>
      </View>
    </View>
  );
};

export default RefinementStats;
