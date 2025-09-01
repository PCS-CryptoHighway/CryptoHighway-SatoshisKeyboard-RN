// components/CenterTabButton.tsx
import React from 'react';
import { PlatformPressable } from '@react-navigation/elements';
import { useNavigation, useNavigationState } from '@react-navigation/native';

type Props = React.ComponentProps<typeof PlatformPressable> & {
  routeName: 'Silkroad' | 'CryptoHighway'; // merkez tabın adı
};

const CenterTabButton: React.FC<Props> = ({ routeName, onPress, ...rest }) => {
  const tabNav = useNavigation<any>(); // Tab context
  const tab = tabNav.getParent?.(); // ← MainStack (parent)
  const isSelected = useNavigationState(
    s => s.routes[s.index]?.name === routeName,
  );

  const target = routeName === 'Silkroad' ? 'CryptoHighwayTab' : 'SilkroadTab';

  return (
    <PlatformPressable
      {...rest}
      onPress={(e: any) => {
        if (isSelected) {
          e?.preventDefault?.(); // web için
          tab?.replace?.(target); // initialRouteName devreye girer
          // Eğer merkez sekmeyi özellikle açmak istersen:
          // root?.replace?.(target, { screen: routeName === 'Silkroad' ? 'CryptoHighway' : 'Silkroad' });
        } else {
          onPress?.(e); // focus değilken normal navigate
        }
      }}
    />
  );
};

export default React.memo(CenterTabButton);
