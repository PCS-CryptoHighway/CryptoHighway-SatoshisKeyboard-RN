import OrderCard from './OrderCard';
import PositionCard from './PositionCard';
import TradeHistoryCard from './TradeCard';
import { TradeCardComponentProps } from './types';

export const TradeCard = (props: TradeCardComponentProps) => {
  switch (props.variant) {
    case 'POSITION':
      return <PositionCard {...props} />;
    case 'ORDER':
      return <OrderCard {...props} />;
    case 'TRADE':
      return <TradeHistoryCard {...props} />;
    default:
      return null;
  }
};
