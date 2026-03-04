import { ItemStatBlueprint } from '../services/refinement/refinement.types';

/**
 * Calculates item stats based on scaling definitions in the blueprint.
 * Formula: Base + (StandardLevel * StandardScale) + (ParagonLevel * ParagonScale)
 */
export const calculateItemStats = (
  blueprint: ItemStatBlueprint,
  level: number,
): Record<string, number> => {
  if (!blueprint) return {};

  const standardLevels = Math.min(level, 10);
  const paragonLevels = Math.max(0, level - 10);

  const finalStats: Record<string, number> = {};

  for (const [stat, baseValue] of Object.entries(blueprint.baseStats)) {
    const standardGain = standardLevels * blueprint.standardScaling;
    const paragonGain = paragonLevels * blueprint.paragonScaling;

    finalStats[stat] = Number(
      (baseValue + standardGain + paragonGain).toFixed(4),
    );
  }

  return finalStats;
};
