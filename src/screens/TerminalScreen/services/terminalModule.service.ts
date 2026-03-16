import { TerminalModule } from '../store/terminalStore';

export type TerminalFilterItem = {
  id: TerminalModule;
  labelKey: string;
};

export const TERMINAL_FILTER_ITEMS: TerminalFilterItem[] = [
  { id: 'caravan', labelKey: 'terminal.modules.caravan' },
  { id: 'signal', labelKey: 'terminal.modules.signal' },
  { id: 'item', labelKey: 'terminal.modules.item' },
  { id: 'crypto', labelKey: 'terminal.modules.crypto' },
];

export const getRefreshScopeForModule = (module: TerminalModule): string => {
  switch (module) {
    case 'signal':
      return 'Signal';
    case 'crypto':
      return 'Market';
    case 'caravan':
      return 'Terminal';
    case 'item':
    default:
      return 'Terminal';
  }
};
