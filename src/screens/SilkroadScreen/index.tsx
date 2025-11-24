import { Pressable, View } from 'react-native';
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
import { SheetAPI } from '../../store/sheetStore';
import { InventoryBody } from '../../components/Sheet/InventoryBody';

const SilkroadScreen = () => {
  const { theme } = useTheme();
  const { item } = usePopupStore();
  const [isMerchantSearchActive, setIsMerchantSearchActive] = useState(false);

  const handleOpenInventory = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <InventoryBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['75%'],
        wrapWithBase: false,
      },
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <Caravan />
      <Merchant
        isSearchActive={isMerchantSearchActive}
        onOpenSearch={() => setIsMerchantSearchActive(true)}
        onCloseSearch={() => setIsMerchantSearchActive(false)}
      />
      <BuyPopUp item={item} />
      <AddItemButton
        style={{
          position: 'absolute',
          bottom: verticalScale(16),
          right: verticalScale(16),
          zIndex: 20,
        }}
        onPress={handleOpenInventory}
      />
      {isMerchantSearchActive && (
        <Pressable
          style={styles.screenBackdrop}
          onPress={() => setIsMerchantSearchActive(false)}
        />
      )}
    </View>
  );
};

export default SilkroadScreen;
