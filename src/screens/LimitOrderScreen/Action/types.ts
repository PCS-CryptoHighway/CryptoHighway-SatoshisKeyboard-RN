import { NumpadItemData } from '../../../components/Numpad/NumpadItem';
import { oranMetni, type SayiDili } from '../../../sk/sayi/sayi';

/** Yüzde tuşu: `-5%` / `+5%` (TR `-%5` / `+%5`); `index.tsx` işareti ve `%`yi ayıklayıp sayıyı okur. */
const yuzdeTusu = (isBuy: boolean, n: number, dil: SayiDili): string => `${isBuy ? '-' : '+'}${oranMetni(n, dil)}`;

export const getNumpadLayout = (isBuy: boolean, dil: SayiDili): NumpadItemData[][] => [
  [
    { value: yuzdeTusu(isBuy, 5, dil), type: 'action' },
    { value: '1', type: 'number' },
    { value: '2', type: 'number' },
    { value: '3', type: 'number' },
  ],
  [
    { value: yuzdeTusu(isBuy, 2, dil), type: 'action' },
    { value: '4', type: 'number' },
    { value: '5', type: 'number' },
    { value: '6', type: 'number' },
  ],
  [
    { value: yuzdeTusu(isBuy, 1, dil), type: 'action' },
    { value: '7', type: 'number' },
    { value: '8', type: 'number' },
    { value: '9', type: 'number' },
  ],
  [
    { value: 'CLEAR', type: 'action' },
    { value: ',', type: 'number' },
    { value: '0', type: 'number' },
    { value: 'BACKSPACE', type: 'icon' },
  ],
];
