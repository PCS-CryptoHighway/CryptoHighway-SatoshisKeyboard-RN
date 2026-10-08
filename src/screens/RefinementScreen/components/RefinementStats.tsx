import React from 'react';
import { View, Text } from 'react-native';
import { useStyles } from '../styles';
import {
  ItemStatBlueprint,
  RefinementPreview,
} from '../../../services/refinement/refinement.types';
import { useTranslation } from 'react-i18next';
import { calculateItemStats } from '../../../utils/refinementUtils';
import { sanalKurCumle } from '../../../sk/para/kurAdi';
import { oranMetni, seciliParaDili } from '../../../sk/sayi/sayi';
// Maliyet P1X defteridir (100 P1X = $1) → `p1xMetni`; okunamazsa "—".
import { p1xMetni } from '../../../sk/para/sanalDolar';
import { bilinenMetin } from '../../../sk/sifir/yokluk';

interface Props {
  preview: RefinementPreview | null;
  isLoading: boolean;
  blueprint: ItemStatBlueprint | null;
}

const RefinementStats: React.FC<Props> = ({
  preview,
  isLoading,
  blueprint,
}) => {
  const { t } = useTranslation();
  const styles = useStyles();

  if (!preview) {
    if (isLoading) {
      return (
        <View style={styles.statsContainer}>
          <Text style={styles.statsLabel}>
            {t('refinement.loading', 'Loading preview...')}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsLabel}>
          {t(
            'refinement.selectItemDesc',
            'Select an item to see refinement details.',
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
        <Text style={styles.statsValue}>{oranMetni(preview.baseChance, seciliParaDili())}</Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>
          {t('refinement.costUsd', `Cost (${sanalKurCumle()})`)}
        </Text>
        <Text style={styles.statsValue}>{bilinenMetin(preview.usdCost, c => p1xMetni(c, seciliParaDili()))}</Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>
          {t('refinement.costGold', 'Cost (Gold)')}
        </Text>
        <Text style={styles.statsValue}>{preview.goldCost} Gold</Text>
      </View>

      {/* Dynamic Item Stat Calculations */}
      {blueprint &&
        Object.keys(blueprint.baseStats).map(statKey => {
          const statLabelKey =
            blueprint.translationKey || `item_stats.${statKey}`;
          const currentStats = calculateItemStats(
            blueprint,
            preview.currentLevel,
          );
          const nextStats = calculateItemStats(blueprint, preview.nextLevel);

          return (
            <View key={statKey} style={styles.statsRow}>
              <Text style={styles.statsLabel}>
                {t(statLabelKey)}
              </Text>
              <Text style={styles.statsValue}>
                {currentStats[statKey]} →{' '}
                <Text style={styles.statsValueHighlight}>
                  {nextStats[statKey]}
                </Text>
              </Text>
            </View>
          );
        })}
    </View>
  );
};

export default RefinementStats;
