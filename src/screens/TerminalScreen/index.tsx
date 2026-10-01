import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRenk, useSkIcinde } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { horizontalScale } from '../../utils/metrics';
import TerminalFilter from './components/TerminalFilter';
import MerchantContent from './Contents/MerchantContent';
import CaravanContent from './Contents/CaravanContent';
import SignalContent from './Contents/SignalContent';
import CryptoContent from './Contents/CryptoContent';
import { useTerminalStore } from './store/terminalStore';
import { SkItemTerminal, type SkTerminalSekmesi } from '../../sk/ekran/ekranlar/SkItemTerminal';
import SkProGovde from '../../sk/ekran/ekranlar/SkProGovde';

/**
 * Terminal. Classic: dört modüllü filtre (aynen).
 * SK (A-12 · iOS M1-E E2-3): modül filtresi ÇİZİLMEZ — dünyalar ayırır.
 *   · `signal` → Signal dünyasının kökü: yalnız Signal içeriği.
 *   · `crypto` → Pro'nun trading gövdesi (CH ekranlarının "Market'i aç" niyeti).
 *   · `item` / `caravan` → Item Terminal: COINS · OFFERS + "Official store ›".
 */
const TerminalScreen = () => {
  const r = useRenk();
  const sk = useSkIcinde();
  const activeModule = useTerminalStore(state => state.activeModule);
  const setActiveModule = useTerminalStore(state => state.setActiveModule);

  const content = useMemo(() => {
    switch (activeModule) {
      case 'caravan':
        return <CaravanContent />;
      case 'signal':
        return <SignalContent />;
      case 'crypto':
        return <CryptoContent />;
      case 'item':
      default:
        return <MerchantContent />;
    }
  }, [activeModule]);

  if (sk) {
    if (activeModule === 'signal') {
      return (
        <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
          <View style={styles.content}>
            <SignalContent />
          </View>
        </View>
      );
    }
    if (activeModule === 'crypto') return <SkProGovde />;
    const degisti = (s: SkTerminalSekmesi) => {
      if (s === 'offers') setActiveModule('item');
      if (s === 'resmi') setActiveModule('caravan');
    };
    return (
      <SkItemTerminal
        ilk={activeModule === 'caravan' ? 'resmi' : 'offers'}
        degisti={degisti}
        teklifler={<MerchantContent />}
        resmi={<CaravanContent />}
      />
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('zemin', K.black2),
        },
      ]}
    >
      <TerminalFilter />
      <View style={styles.content}>{content}</View>
    </View>
  );
};

export default React.memo(TerminalScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  content: {
    flex: 1,
  },
});
