/**
 * SK Pro dünyasının gövdesi — MARKET OPS · BLOCKCHAIN (A-12 · iOS M1-E E2-2).
 *
 * iOS'ta SK Pro kökü `CryptoView`dur (fiyat kartı · grafik · üç tuş ·
 * Orders/Trades/Positions). RN'in Classic Pro sekmesi kilitli matris
 * ekranıdır (1.3'te Pro trading o sekmede yoktu); trading RN'de Terminal ›
 * Crypto modülünde yaşar. SK Pro gövdesi O parçalardan kurulur — Classic'in
 * Pro sekmesi (matris) ve Crypto modülü DOKUNULMADAN durur (§9 D8, eksiltme yok).
 *
 * Plan §0.3 KARAR'ları:
 *   · Başlık "MARKET OPS · BLOCKCHAIN" — ekran başı 20 px kademesi (#17).
 *   · Piyasa pili coin'in piyasaları: BTC → [BTC] · ETH → [ETH · PAXG] ·
 *     SOL → [SOL · KEY]. Coin ve piyasa kabuğun durumundan okunur (tek kaynak:
 *     `useSkDurum.proCoin` / `proPiyasa`); bu gövde coin SEÇMEZ.
 *   · Tuşlar REINFORCE / Long · ATTACK / Short · ACTION / Realize All
 *     (`SkAksiyonTusu`, basış = aksiyon).
 *   · h.42 KEY: bölme yerinde, OFFLINE + tek satır, Long/Short ÇİZİLMEZ,
 *     besleme istenmez.
 *   · PAXG: sunucu yayınlamıyorsa OFFLINE (fiyat deposunun 15 sn kuralı);
 *     canlı besleme yokken Long/Short sönük. Sahte fiyat yok.
 *   · Canlı dil: ● LIVE · VIRTUAL $ rozetleri, grafikte "LIVE DATA · VIRTUAL $"
 *     filigranı (iOS `pro.sim.watermark`).
 *   · İki katman: Barbell kapısı tek satır + ⓘ `ch.pro.barbell`.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Spacer from '../../../components/Spacer';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useLiveTicker } from '../../../hook/useLiveTicker';
import type { FiyatDurumu } from '../../../providers/Price/fiyatDeposu';
import SymbolStats from '../../../screens/TerminalScreen/Contents/CryptoContent/components/SymbolStats';
import UPnlBar from '../../../screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar';
import Chart from '../../../screens/TerminalScreen/Contents/CryptoContent/components/Chart';
import RealizeSheet from '../../../screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet';
import TradeList from '../../../screens/TerminalScreen/Contents/CryptoContent/components/TradeList';
import TradesFilter from '../../../screens/TerminalScreen/Contents/CryptoContent/components/TradesFilter';
import { useCryptoContentController } from '../../../screens/TerminalScreen/Contents/CryptoContent/hooks/useCryptoContentController';
import { useCryptoContentStore } from '../../../screens/TerminalScreen/Contents/CryptoContent/stores/cryptoContent.store';
import { useSkDurum } from '../../kabuk/durum';
import { SkYazi } from '../../kabuk/SkYazi';
import { ekT } from '../dil';
import { renkCozucu, useSkTemaAdi } from '../tema';
import { K } from '../klasik';
import {
  SkAksiyonTusu,
  SkCanliRozeti,
  SkSanalDolarRozeti,
  SkYuzeyDegeri,
  SkYuzeyDurumu,
  SkYuzeyKarti,
  type BeslemeDurumu,
} from '../SkYuzey';

/** Plan §0.3 Pro piyasa pili — coin → piyasaları (iOS `SKDunya.proPiyasalari`). */
export const PRO_PIYASALARI: Record<string, readonly string[]> = {
  BTC: ['BTC'],
  ETH: ['ETH', 'PAXG'],
  SOL: ['SOL', 'KEY'],
};

/** Grafik ve emir paneli olan (sunucunun yayınladığı) coin piyasaları. */
const COIN_PIYASASI = new Set(['BTC', 'ETH', 'SOL']);

export const beslemeDurumu = (d: FiyatDurumu): BeslemeDurumu =>
  d === 'LIVE' ? 'canli' : d === 'OFFLINE' ? 'cevrimdisi' : 'baglaniyor';

/**
 * Kabuğun Pro seçimi. `proPiyasa` A-10'un `sk-kabuk2` dalıyla gelir; o
 * birleşene dek piyasa coin'in kendisidir (pil tek seçenekli davranır).
 */
export const useProSecimi = (): { coin: string; piyasa: string } => {
  const coin = useSkDurum(s => s.proCoin);
  const piyasa = useSkDurum(s => (s as { proPiyasa?: string }).proPiyasa);
  const gecerli = piyasa && (PRO_PIYASALARI[coin] ?? []).includes(piyasa) ? piyasa : coin;
  return { coin, piyasa: gecerli };
};

const SkProGovde: React.FC = () => {
  const r = renkCozucu(useSkTemaAdi());
  const odakta = useIsFocused();
  const { piyasa } = useProSecimi();
  const coinPiyasasi = COIN_PIYASASI.has(piyasa);
  const anahtarPiyasasi = piyasa === 'KEY';

  // KEY'de besleme İSTENMEZ (h.42); PAXG ve coin'ler fiyat deposundan.
  const ticker = useLiveTicker(anahtarPiyasasi ? null : piyasa);
  const durum: BeslemeDurumu = anahtarPiyasasi ? 'cevrimdisi' : beslemeDurumu(ticker.durum);

  const setSelectedSymbol = useCryptoContentStore(s => s.setSelectedSymbol);
  useEffect(() => {
    if (coinPiyasasi) setSelectedSymbol(piyasa);
  }, [coinPiyasasi, piyasa, setSelectedSymbol]);

  const { navigateTo, navigation } = useAppNavigation();
  const { data: wallet } = useWallet();
  const { listRef, tradeFilter, isChartActive, handleChartTouchStart, handleChartTouchEnd } =
    useCryptoContentController();
  const [barbellAcik, setBarbellAcik] = useState(false);
  const [realizeAcik, setRealizeAcik] = useState(false);

  const isle = useCallback(
    (side: 'LONG' | 'SHORT') => {
      if (wallet?.strategyMode !== 'BARBELL') {
        setBarbellAcik(true);
        return;
      }
      navigateTo('CreateOrderScreen', { symbol: piyasa, initialSide: side });
    },
    [wallet?.strategyMode, navigateTo, piyasa],
  );
  const cuzdanaGit = useCallback(() => {
    setBarbellAcik(false);
    (navigation as unknown as { navigate: (a: string, b: object) => void }).navigate('Profile', {
      screen: 'Wallet',
    });
  }, [navigation]);

  const canli = durum === 'canli';
  const baslik = useMemo(
    () => (
      <View style={styles.baslik}>
        <SkYuzeyDegeri testID="sk-pro-baslik" metin={ekT('sk.pro.baslik', 'MARKET OPS · BLOCKCHAIN')} ekranBasi />
        <View style={styles.rozetler}>
          <SkCanliRozeti durum={durum} />
          <SkSanalDolarRozeti />
        </View>
      </View>
    ),
    [durum],
  );

  const tuslar = (
    <View style={styles.tuslar}>
      {anahtarPiyasasi ? null : (
        <>
          <SkAksiyonTusu
            testID="sk-pro-reinforce"
            etiket={ekT('sk.pro.tus.reinforce', 'REINFORCE')}
            altYazi={ekT('sk.pro.tus.long', 'Long')}
            renk={r('veri', '')}
            acik={canli}
            asgariYukseklik={56}
            accessibilityLabel={ekT('pro.zone.long.a11y', 'Reinforce — open a long position')}
            basildi={() => isle('LONG')}
          />
          <SkAksiyonTusu
            testID="sk-pro-attack"
            etiket={ekT('sk.pro.tus.attack', 'ATTACK')}
            altYazi={ekT('sk.pro.tus.short', 'Short')}
            renk={r('zarar', '')}
            acik={canli}
            asgariYukseklik={56}
            accessibilityLabel={ekT('pro.zone.short.a11y', 'Attack — open a short position')}
            basildi={() => isle('SHORT')}
          />
        </>
      )}
      <SkAksiyonTusu
        testID="sk-pro-action"
        etiket={ekT('sk.pro.tus.action', 'ACTION')}
        altYazi={ekT('sk.pro.tus.realizeAll', 'Realize All')}
        asgariYukseklik={56}
        accessibilityLabel={ekT('pro.zone.realize.a11y', 'Action — close all open positions')}
        basildi={() => setRealizeAcik(true)}
      />
    </View>
  );

  const ustBolum = (
    <View style={styles.ust}>
      {baslik}
      {coinPiyasasi ? (
        <>
          <SymbolStats />
          <UPnlBar onPress={() => setRealizeAcik(true)} />
          <View
            onTouchStart={handleChartTouchStart}
            onTouchEnd={handleChartTouchEnd}
            onTouchCancel={handleChartTouchEnd}
          >
            {odakta ? <Chart /> : null}
            <View pointerEvents="none" style={styles.filigran}>
              <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>
                {ekT('pro.sim.watermark', 'LIVE DATA · VIRTUAL $')}
              </SkYazi>
            </View>
          </View>
        </>
      ) : (
        <SkYuzeyKarti testID={`sk-pro-piyasa-${piyasa}`} baslik={piyasa} rozet={<SkCanliRozeti durum={durum} />}>
          {anahtarPiyasasi ? (
            <SkYuzeyDurumu dilAnahtari="sk.pro.key.kapali" metin="Opens with the real market" />
          ) : canli ? (
            <SkYuzeyDegeri metin={`$${ticker.formattedPrice}`} renk={r('veri', '')} />
          ) : null}
        </SkYuzeyKarti>
      )}
      {tuslar}
      <Spacer height={4} />
    </View>
  );

  return (
    <View testID="sk-pro-govde" style={[styles.ekran, { backgroundColor: r('zemin', '') }]}>
      <TradeList
        ref={listRef}
        filter={tradeFilter}
        ListHeaderComponent={ustBolum}
        StickyHeaderComponent={<TradesFilter />}
        scrollEnabled={!isChartActive}
      />

      <Modal visible={barbellAcik} transparent animationType="slide" onRequestClose={() => setBarbellAcik(false)}>
        <Pressable
          style={[styles.perde, { backgroundColor: r('perde', K.a000000_55) }]}
          onPress={() => setBarbellAcik(false)}
        >
          <Pressable onPress={() => {}} style={styles.sheet}>
            <SkYuzeyKarti
              testID="sk-pro-barbell"
              baslik={ekT('Barbell Strategy Required', 'Barbell Strategy Required')}
              bilgi="ch.pro.barbell"
            >
              <SkYuzeyDurumu
                dilAnahtari="Activate Barbell in Wallet to start trading."
                metin="Activate Barbell in Wallet to start trading."
              />
              <SkAksiyonTusu bicim="birincil" etiket={ekT('Wallet', 'Wallet')} basildi={cuzdanaGit} />
            </SkYuzeyKarti>
          </Pressable>
        </Pressable>
      </Modal>
      <RealizeSheet visible={realizeAcik} onClose={() => setRealizeAcik(false)} />
    </View>
  );
};

export default React.memo(SkProGovde);

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  ust: { paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  baslik: { gap: 6 },
  rozetler: { flexDirection: 'row', gap: 6 },
  tuslar: { flexDirection: 'row', gap: 8 },
  filigran: { position: 'absolute', right: 8, bottom: 8 },
  perde: { flex: 1, justifyContent: 'flex-end' },
  sheet: { padding: 16, paddingBottom: 36 },
});
