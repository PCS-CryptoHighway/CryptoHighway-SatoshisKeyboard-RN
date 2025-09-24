import { View } from 'react-native';
import SubHeader from '../../components/SubHeader';
import Caravan from './Caravan';
import React, { useState } from 'react';
import Merchant from './Merchant';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import BuyPopUp from './Pop-up';
import { usePopupStore } from '../../store/popupStore';
import AddItemButton from '../../components/AddItemButton';
import { verticalScale } from '../../utils/metrics';

const SilkroadScreen = () => {
  const { theme } = useTheme();
  const { item } = usePopupStore();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <Caravan />
      <Merchant />
      <BuyPopUp item={item} />
      <AddItemButton
        style={{
          position: 'absolute',
          bottom: verticalScale(16),
          right: verticalScale(16),
        }}
        onPress={() => {}}
      />
    </View>
  );
};

export default SilkroadScreen;
