import { NumpadItemData } from '../../../components/Numpad/NumpadItem';

export const getNumpadLayout = (isBuy: boolean): NumpadItemData[][] => [
  [
    { value: isBuy ? '-5%' : '+5%', type: 'action' },
    { value: '1', type: 'number' },
    { value: '2', type: 'number' },
    { value: '3', type: 'number' },
  ],
  [
    { value: isBuy ? '-2%' : '+2%', type: 'action' },
    { value: '4', type: 'number' },
    { value: '5', type: 'number' },
    { value: '6', type: 'number' },
  ],
  [
    { value: isBuy ? '-1%' : '+1%', type: 'action' },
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
