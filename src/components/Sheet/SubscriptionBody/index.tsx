import React from 'react';
import { SheetAPI } from '../../../store/sheetStore';
import { SubscriptionBody } from './SubscriptionBody';

// Re-export main component
export { SubscriptionBody };

// Re-export sub-components for flexibility
export { CrownIcon, SparkleIcon, CheckIcon, SignalIcon, TerminalIcon } from './icons';
export { FeatureItem } from './FeatureItem';
export { GlowBackground } from './GlowBackground';
export { styles } from './styles';

// Helper function to open the subscription sheet
export const openSubscriptionSheet = () => {
  SheetAPI.open(
    'custom',
    {
      render: (id: string) => <SubscriptionBody id={id} />,
    },
    {
      allowBackdropClose: true,
      snapPoints: ['90%'],
      wrapWithBase: true,
    },
  );
};

export default SubscriptionBody;

