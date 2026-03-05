import { TerminalModule } from '../store/terminalStore';
import { IconName } from '../../../components/Icon';

export type TerminalFilterItem = {
  id: TerminalModule;
  labelKey: string;
  icon: IconName;
};

export const TERMINAL_FILTER_ITEMS: TerminalFilterItem[] = [
  { id: 'merchant', labelKey: 'terminal.modules.merchant', icon: 'shopping-cart' },
  { id: 'caravan', labelKey: 'terminal.modules.caravan', icon: 'store' },
  { id: 'signal', labelKey: 'terminal.modules.signal', icon: 'flash' },
  { id: 'crypto', labelKey: 'terminal.modules.crypto', icon: 'line-chart' },
];

export const getRefreshScopeForModule = (module: TerminalModule): string => {
  switch (module) {
    case 'signal':
      return 'Signal';
    case 'crypto':
      return 'Market';
    case 'caravan':
      return 'Terminal';
    case 'merchant':
    default:
      return 'Terminal';
  }
};
