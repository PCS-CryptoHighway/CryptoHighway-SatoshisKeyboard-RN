import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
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
import AsyncStorage from '@react-native-async-storage/async-storage';

const SilkroadScreen = () => {
  const { theme } = useTheme();
  const { item } = usePopupStore();
  const [isMerchantSearchActive, setIsMerchantSearchActive] = useState(false);
  const logger = useMemo(() => createUILogger('Screen:Silkroad'), []);
  const userId = useAuthStore(state => state.user?.uid);
  const [refreshing, setRefreshing] = useState(false);

  // Sayfa yenileme için hook - veri refresh
  useScreenRefresh('Silkroad');
  usePushNotification(userId);

  useEffect(() => {
    logger.info('Silkroad screen mounted');
  }, [logger]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      triggerFullRefresh('Silkroad');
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
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        scrollEnabled={false}
      >
        <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
        <Caravan />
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
        />
        <BuyPopUp item={item} />
      </ScrollView>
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

export default SilkroadScreen;
