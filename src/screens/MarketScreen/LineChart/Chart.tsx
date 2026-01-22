import React, {
  useMemo,
  useEffect,
  useRef,
  useCallback,
  useState,
} from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useBinanceChart } from '../../../hook/useBinanceChart';
import { useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { TimeOption } from './Time';

type ChartProps = {
  interval: TimeOption;
};

const Chart: React.FC<ChartProps> = ({ interval }) => {
  const { theme } = useTheme();
  const webViewRef = useRef<WebView>(null);
  const selectedCoin = useCoinStore(state => state.selectedCoin);

  const [isWebViewReady, setIsWebViewReady] = useState(false);

  const { candles, isLoading, isLoadingMore, error, loadMore, hasMore } =
    useBinanceChart({
      symbol: selectedCoin,
      interval,
      limit: 300,
    });

  const isDark = theme.mode === 'dark';
  const backgroundColor = isDark ? '#0D0D0D' : '#FFFFFF';
  const textColor = isDark ? '#9CA3AF' : '#6B7280';
  const gridColor = isDark ? '#1F1F1F' : '#E5E7EB';
  const lineColor = theme.colors.primary;
  const crosshairColor = isDark ? '#4B5563' : '#9CA3AF';

  const userTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (e) {
      return 'Europe/Istanbul';
    }
  }, []);

  const chartHTML = useMemo(() => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <script src="https://unpkg.com/lightweight-charts@4.1.0/dist/lightweight-charts.standalone.production.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { 
      width: 100%; height: 100%; overflow: hidden;
      background: ${backgroundColor}; 
      touch-action: none;
      -webkit-user-select: none; user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    #chart { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="chart"></div>
  <script>
    const chartContainer = document.getElementById('chart');
    
    const formatTime = (time) => {
        const date = new Date(time * 1000);
        const interval = '${interval}';

        if (interval === '1w') {
             return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: '2-digit' });
        }
        
        if (interval === '1d' || interval === '3d') {
            return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
        }
        return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    // DÜZELTME 1: FİYAT FORMATLAYICI (Y EKSENİ - Dinamik Ondalık)
    const formatPrice = (price) => {
        if (price >= 10000) return price.toFixed(0);  // BTC: 89324
        if (price >= 1000) return price.toFixed(1);   // ETH: 2965.3
        if (price >= 100) return price.toFixed(2);    // SOL: 127.45
        if (price >= 1) return price.toFixed(4);      // XRP: 1.9082
        if (price >= 0.01) return price.toFixed(5);   // DOGE: 0.12452
        if (price >= 0.0001) return price.toFixed(6); // SHIB etc
        return price.toFixed(8);                      // Very small coins
    };

    const chart = LightweightCharts.createChart(chartContainer, {
      width: chartContainer.clientWidth,
      height: chartContainer.clientHeight,
      layout: {
        background: { type: 'solid', color: '${backgroundColor}' },
        textColor: '${textColor}',
        fontFamily: "'DM Sans', sans-serif",
      },
      grid: {
        vertLines: { color: '${gridColor}', style: 1 },
        horzLines: { color: '${gridColor}', style: 1 },
      },
      rightPriceScale: {
        visible: true,
        borderColor: '${gridColor}',
        autoScale: true, 
        scaleMargins: {
            top: 0.1,
            bottom: 0.1,
        },
      },
      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal,
        vertLine: {
            color: '${crosshairColor}', width: 1, style: LightweightCharts.LineStyle.Dashed, labelBackgroundColor: '${lineColor}',
        },
        horzLine: {
            color: '${crosshairColor}', width: 1, style: LightweightCharts.LineStyle.Dashed, labelBackgroundColor: '${lineColor}',
        },
      },
      localization: {
        locale: 'tr-TR',
        timeFormatter: formatTime, 
        priceFormatter: formatPrice, // Dinamik formatlayıcıyı buraya bağladık
      },
      timeScale: {
        borderColor: '${gridColor}',
        timeVisible: true,
        secondsVisible: ${interval === '1s'},
        fixLeftEdge: false,
        rightOffset: 5,
        tickMarkFormatter: (time, tickMarkType, locale) => {
            const date = new Date(time * 1000);
            const interval = '${interval}';

            if (interval === '1w') {
                 return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: '2-digit' });
            }

            if (interval === '1d' || interval === '3d') {
                 return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
            }
            if (interval === '1s') {
                 return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
            }
            return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hour12: false });
        },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
      kineticScroll: {
        touch: true,
        mouse: true,
      }
    });

    const lineSeries = chart.addAreaSeries({
      lineColor: '${lineColor}',
      lineWidth: 2,
      topColor: '${lineColor}33',
      bottomColor: '${lineColor}00',
      priceFormat: {
        type: 'custom',
        formatter: formatPrice, // Custom formatter kullan
        minMove: 0.00000001, 
      },
    });

    chart.subscribeClick(() => {
        chart.clearCrosshairPosition();
    });

    new ResizeObserver(entries => {
      if (entries.length === 0 || entries[0].target !== chartContainer) { return; }
      const newRect = entries[0].contentRect;
      chart.applyOptions({ width: newRect.width, height: newRect.height });
    }).observe(chartContainer);

    let isRequestingMore = false;

    window.loadingComplete = () => {
        isRequestingMore = false;
    };
    
    chart.timeScale().subscribeVisibleLogicalRangeChange((logicalRange) => {
        if (logicalRange && logicalRange.from < 10 && !isRequestingMore) {
            isRequestingMore = true;
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'loadMore' }));
        }
    });

    window.clearData = () => {
       lineSeries.setData([]);
       // Force price scale full reset by toggling autoScale off then on
       const rightScale = chart.priceScale('right');
       rightScale.applyOptions({ autoScale: false });
       rightScale.applyOptions({ 
         autoScale: true,
         scaleMargins: { top: 0.1, bottom: 0.1 }
       });
       // Also reset time scale zoom level
       chart.timeScale().resetTimeScale();
    };

    window.setData = (data) => {
        const sorted = data.sort((a, b) => a.time - b.time);
        lineSeries.setData(sorted);
        // Force price scale to recalculate by toggling autoScale
        const rightScale = chart.priceScale('right');
        rightScale.applyOptions({ autoScale: false });
        rightScale.applyOptions({ 
          autoScale: true,
          scaleMargins: { top: 0.1, bottom: 0.1 }
        });
        
        // Determine visible bars based on interval
        const interval = '${interval}';
        let targetVisibleBars = 80; // default
        if (interval === '1s') targetVisibleBars = 120; // 2 minutes for 1s
        else if (interval === '1m' || interval === '5m') targetVisibleBars = 60;
        else if (interval === '15m' || interval === '1h') targetVisibleBars = 50;
        else if (interval === '1d' || interval === '1w') targetVisibleBars = 40;
        
        const dataLength = sorted.length;
        
        // Only use custom range if we have enough data, otherwise fitContent
        if (dataLength >= targetVisibleBars) {
          chart.timeScale().setVisibleLogicalRange({
            from: dataLength - targetVisibleBars,
            to: dataLength + 5
          });
        } else {
          // Not enough data yet, let chart auto-fit
          chart.timeScale().fitContent();
        }
        window.loadingComplete();
    };

    window.prependData = (newData) => {
        const oldData = lineSeries.data();
        const oldRange = chart.timeScale().getVisibleLogicalRange();
        
        const sortedFullData = newData.sort((a, b) => a.time - b.time);
        lineSeries.setData(sortedFullData);

        if (oldRange) {
            const newItemsCount = sortedFullData.length - oldData.length;
            if (newItemsCount > 0) {
                chart.timeScale().setVisibleLogicalRange({
                    from: oldRange.from + newItemsCount,
                    to: oldRange.to + newItemsCount
                });
            }
        }
        window.loadingComplete();
    };

    window.updateLast = (candle) => {
        lineSeries.update(candle);
    };

    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));

  </script>
</body>
</html>
    `;
  }, [
    backgroundColor,
    textColor,
    gridColor,
    lineColor,
    crosshairColor,
    interval,
    userTimezone,
  ]);

  const prevCandlesLength = useRef(0);
  const currentSymbol = useRef(selectedCoin);

  // Coin veya Interval değişince reset
  useEffect(() => {
    if (selectedCoin !== currentSymbol.current || interval) {
      currentSymbol.current = selectedCoin;
      prevCandlesLength.current = 0;

      if (isWebViewReady && webViewRef.current) {
        webViewRef.current.injectJavaScript(`window.clearData(); true;`);
      }
    }
  }, [selectedCoin, interval, isWebViewReady]);

  // Loading bitince kilidi aç
  useEffect(() => {
    if (!isLoadingMore && isWebViewReady) {
      webViewRef.current?.injectJavaScript(
        'if(window.loadingComplete) window.loadingComplete(); true;',
      );
    }
  }, [isLoadingMore, isWebViewReady]);

  // Data Injection
  useEffect(() => {
    if (
      !candles ||
      candles.length === 0 ||
      !webViewRef.current ||
      !isWebViewReady
    )
      return;

    const formattedData = candles.map(c => ({
      time: Math.floor(c.openTime / 1000),
      value: c.close,
    }));

    // DÜZELTME 2: PAGINATION MANTIĞI
    // isLoadingMore kontrolüne güvenmek yerine, gelen veri miktarındaki değişime bakıyoruz.
    if (prevCandlesLength.current === 0) {
      // 1. İLK YÜKLEME
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.setData(${JSON.stringify(formattedData)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    } else if (candles.length > prevCandlesLength.current + 2) {
      // 2. PAGINATION (GEÇMİŞ YÜKLEME)
      // Eğer mevcut uzunluktan 2'den fazla veri geldiyse, bu bir loadMore işlemidir.
      // (Canlı veride genelde 0 veya 1 artar)
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.prependData(${JSON.stringify(formattedData)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    } else {
      // 3. LIVE UPDATE
      // Sadece son mumu güncelle
      const lastCandle = formattedData[formattedData.length - 1];
      webViewRef.current.injectJavaScript(
        `window.updateLast(${JSON.stringify(lastCandle)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    }
  }, [candles, isWebViewReady]); // isLoadingMore dependency'den çıkarıldı

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const message = JSON.parse(event.nativeEvent.data);
        if (message.type === 'ready') {
          setIsWebViewReady(true);
        } else if (message.type === 'loadMore') {
          if (hasMore && !isLoadingMore) {
            loadMore();
          } else if (!hasMore) {
            webViewRef.current?.injectJavaScript(
              'window.loadingComplete(); true;',
            );
          }
        }
      } catch (e) {}
    },
    [hasMore, isLoadingMore, loadMore],
  );

  const showLoading = !isWebViewReady || (isLoading && candles.length === 0);

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: chartHTML }}
        style={[styles.webView, { opacity: showLoading ? 0 : 1 }]}
        scrollEnabled={false}
        bounces={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        onMessage={handleMessage}
        androidLayerType="hardware"
        renderToHardwareTextureAndroid={true}
        nestedScrollEnabled={true}
      />

      {showLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      )}

      {isLoadingMore && isWebViewReady && candles.length > 0 && (
        <View style={styles.paginationLoader}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      )}
    </View>
  );
};

export default React.memo(Chart);

const styles = StyleSheet.create({
  container: {
    height: verticalScale(240),
    width: horizontalScale(360),
    backgroundColor: COLORS.surfaceDark2,
    borderRadius: moderateScale(8),
    overflow: 'hidden',
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.surfaceDark2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  paginationLoader: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    padding: 4,
  },
});
