import { TerminalModule } from '../../TerminalScreen/store/terminalStore';
import { IconName } from '../../../components/Icon';

export type ProFilterItem = {
  id: TerminalModule;
  labelKey: string;
  icon: IconName;
};

export const PRO_FILTER_ITEMS: ProFilterItem[] = [
  { id: 'caravan', labelKey: 'terminal.modules.caravan', icon: 'store' },
  { id: 'signal', labelKey: 'terminal.modules.signal', icon: 'flash' },
  {
    id: 'item',
    labelKey: 'terminal.modules.item',
    icon: 'shopping-cart',
  },
  { id: 'crypto', labelKey: 'terminal.modules.crypto', icon: 'line-chart' },
];
