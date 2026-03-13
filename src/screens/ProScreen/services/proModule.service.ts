import { TerminalModule } from '../../TerminalScreen/store/terminalStore';
import { IconName } from '../../../components/Icon';

export type ProFilterItem = {
  id: TerminalModule;
  labelKey: string;
  icon: IconName;
};

export const PRO_FILTER_ITEMS: ProFilterItem[] = [
  { id: 'merchant', labelKey: 'terminal.modules.merchant', icon: 'shopping-cart' },
  { id: 'caravan', labelKey: 'terminal.modules.caravan', icon: 'store' },
  { id: 'signal', labelKey: 'terminal.modules.signal', icon: 'flash' },
  { id: 'crypto', labelKey: 'terminal.modules.crypto', icon: 'line-chart' },
];
