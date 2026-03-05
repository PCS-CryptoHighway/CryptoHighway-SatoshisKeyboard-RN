import { Pressable, View } from 'react-native';
import SubHeader from '../../components/SubHeader';
import Caravan from './Caravan';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Merchant from './Merchant';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import BuyPopUp from './Pop-up';
import { usePopupStore } from '../../store/popupStore';
import AddItemButton from '../../components/AddItemButton';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { SheetAPI } from '../../store/sheetStore';
import { InventoryBody } from '../../components/Sheet/InventoryBody';
import { createUILogger } from '../../utils/logger';
import { triggerFullRefresh, useScreenRefresh } from '../../store/refreshStore';
import { usePushNotification } from '../../hook/usePushNotification';
import { useAuthStore } from '../../store/authStore';

const TerminalScreen = () => {
  const { theme } = useTheme();
  const { item } = usePopupStore();
  const [isMerchantSearchActive, setIsMerchantSearchActive] = useState(false);
  const logger = useMemo(() => createUILogger('Screen:Terminal'), []);
  const userId = useAuthStore(state => state.user?.uid);
  const [refreshing, setRefreshing] = useState(false);

  // Sayfa yenileme için hook - veri refresh
  useScreenRefresh('Terminal');
  usePushNotification(userId);

  useEffect(() => {
    logger.info('Terminal screen mounted');
  }, [logger]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      triggerFullRefresh('Terminal');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleOpenInventory = () => {
    logger.info('Opening inventory sheet');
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
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} pool="TERMINAL" />
      <Caravan />
      <View style={{ flex: 1 }}>
        <Merchant
          isSearchActive={isMerchantSearchActive}
          onOpenSearch={() => {
            logger.debug('Merchant search opened');
            setIsMerchantSearchActive(true);
          }}
          onCloseSearch={() => {
            logger.debug('Merchant search closed');
            setIsMerchantSearchActive(false);
          }}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </View>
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
          onPress={() => {
            logger.debug('Merchant search dismissed via backdrop');
            setIsMerchantSearchActive(false);
          }}
        />
      )}
    </View>
  );
};

export default TerminalScreen;
