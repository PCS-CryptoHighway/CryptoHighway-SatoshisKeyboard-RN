import { IPosition } from '../../../../../services/market/market.types';

export const normalizeSignalPositions = (
  positions: IPosition[] | undefined,
): IPosition[] => {
  if (!positions) return [];
  return positions;
};
