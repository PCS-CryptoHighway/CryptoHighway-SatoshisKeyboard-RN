import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

// Module-level variable — survives screen transitions.
// When a new screen mounts with keyboard already visible,
// useState initialises directly with the correct height.
let _currentKeyboardHeight = 0;

export const useKeyboardHeight = (): number => {
  const [height, setHeight] = useState(_currentKeyboardHeight);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', e => {
      _currentKeyboardHeight = e.endCoordinates.height;
      setHeight(_currentKeyboardHeight);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      _currentKeyboardHeight = 0;
      setHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
};
