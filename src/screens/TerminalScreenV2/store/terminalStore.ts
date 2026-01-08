import { create } from 'zustand';

export type FilterType = 'merchants' | 'time' | 'camel';

// Binance formatı: binlik virgül, ondalık nokta (123,456.789)
export const formatDisplayValue = (value: string): string => {
  if (!value || value === '') return '0';

  // Ondalık ayırıcı kontrolü
  const hasDecimal = value.includes('.');
  const [integerPart, decimalPart] = value.split('.');

  // Binlik ayırıcı ekle
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (hasDecimal) {
    return `${formattedInteger}.${decimalPart || ''}`;
  }
  return formattedInteger;
};

interface TerminalState {
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;

  // Numpad input
  inputValue: string; // Raw değer (123456.78 formatında)
  displayValue: string; // Formatlanmış değer (123,456.78 formatında)

  // Numpad actions
  appendDigit: (digit: string) => void;
  appendDecimal: () => void;
  removeDigit: () => void;
  clear: () => void;
  setMax: (maxValue: number) => void;
  applyPercentage: (percent: number, maxValue: number) => void;
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  activeFilter: 'merchants',
  setActiveFilter: filter => set({ activeFilter: filter }),

  // Numpad state
  inputValue: '',
  displayValue: '0',

  appendDigit: (digit: string) => {
    const current = get().inputValue;
    // Sıfırla başlayamazlar (0 hariç)
    if (current === '' && digit === '0') {
      return;
    }
    // Ondalık kısımda max 8 digit
    if (current.includes('.')) {
      const decimalPart = current.split('.')[1];
      if (decimalPart && decimalPart.length >= 8) return;
    }
    const newValue = current + digit;
    set({
      inputValue: newValue,
      displayValue: formatDisplayValue(newValue),
    });
  },

  appendDecimal: () => {
    const current = get().inputValue;
    if (current.includes('.')) return; // Zaten var
    const newValue = current === '' ? '0.' : current + '.';
    set({
      inputValue: newValue,
      displayValue: formatDisplayValue(newValue),
    });
  },

  removeDigit: () => {
    const current = get().inputValue;
    if (current.length <= 1) {
      set({ inputValue: '', displayValue: '0' });
      return;
    }
    const newValue = current.slice(0, -1);
    set({
      inputValue: newValue,
      displayValue: formatDisplayValue(newValue),
    });
  },

  clear: () => {
    set({ inputValue: '', displayValue: '0' });
  },

  setMax: (maxValue: number) => {
    const stringValue = maxValue.toString();
    set({
      inputValue: stringValue,
      displayValue: formatDisplayValue(stringValue),
    });
  },

  applyPercentage: (percent: number, maxValue: number) => {
    const value = (maxValue * percent) / 100;
    const stringValue = value.toFixed(2).replace(/\.?0+$/, '');
    set({
      inputValue: stringValue,
      displayValue: formatDisplayValue(stringValue),
    });
  },
}));
