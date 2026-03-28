import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MerchantTradePanel from './components/MerchantTradePanel';
import { useMerchantContentController } from './hooks/useMerchantContentController';
import { useTerminalStore } from '../../store/terminalStore';
import { triggerFullRefresh } from '../../../../store/refreshStore';
import { getRefreshScopeForModule } from '../../services/terminalModule.service';

const MerchantContent = () => {
  useMerchantContentController();

  const scrollToTopTrigger = useTerminalStore(s => s.scrollToTopTrigger);
  const activeModule = useTerminalStore(s => s.activeModule);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (scrollToTopTrigger === 0) return;
    triggerFullRefresh(getRefreshScopeForModule(activeModule));
  }, [scrollToTopTrigger, activeModule]);

  return (
    <View style={styles.container}>
      <View style={styles.panelWrap}>
        <MerchantTradePanel />
      </View>
    </View>
  );
};

export default React.memo(MerchantContent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  panelWrap: {
    flex: 1,
  },
});
