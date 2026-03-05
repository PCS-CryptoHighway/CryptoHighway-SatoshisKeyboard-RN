import { IPosition } from '../../../../services/market/market.types';
import { ICurrentSignal } from '../../../../services/signal/signal.types';

export type SignalContentData = {
  signal: ICurrentSignal | undefined;
  positions: IPosition[];
  isLoadingPositions: boolean;
  refreshing: boolean;
};
