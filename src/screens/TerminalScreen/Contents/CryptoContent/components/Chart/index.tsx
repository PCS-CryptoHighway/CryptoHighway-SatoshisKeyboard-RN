import React, {
  useMemo,
  useEffect,
  useRef,
  useCallback,
  useState,
} from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useBinanceChart } from '../../../../../../hook/useBinanceChart';
import { useTheme } from '../../../../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../../../../../utils/metrics';
import { COLORS } from '../../../../../../theme/colors';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import Intervals from './Intervals';

const Chart = () => {
  const { theme } = useTheme();
  const webViewRef = useRef<WebView>(null);

  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const selectedInterval = useCryptoContentStore(
    state => state.selectedInterval,
  );
  const chartType = useCryptoContentStore(state => state.chartType);

  const [isWebViewReady, setIsWebViewReady] = useState(false);

  // Map 'All' to '1w' with large limit for all-time view
  const actualInterval = selectedInterval === 'All' ? '1w' : selectedInterval;
  const actualLimit = selectedInterval === 'All' ? 1000 : 300;

  const { candles, isLoading, isLoadingMore, loadMore, hasMore } =
    useBinanceChart({
      symbol: selectedSymbol,
      interval: actualInterval as any,
      limit: actualLimit,
    });

  const isDark = theme.mode === 'dark';
  const backgroundColor = 'transparent';
  const textColor = '#FFFFFF99';
  const lineColor = '#20FFEA';
  const crosshairColor = isDark ? '#4B5563' : '#9CA3AF';
  const topColor = 'rgba(0, 213, 190, 0.6)';
  const bottomColor = 'rgba(3, 24, 34, 0.2)';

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
      background: transparent; 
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
        const interval = '${actualInterval}';
        if (interval === '1w') {
             return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: '2-digit' });
        }
        if (interval === '1d' || interval === '3d') {
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
        }
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const formatPrice = (price) => {
        if (price >= 10000) return price.toFixed(0); 
        if (price >= 1000) return price.toFixed(1);  
        if (price >= 100) return price.toFixed(2);   
        if (price >= 1) return price.toFixed(4);     
        if (price >= 0.01) return price.toFixed(5);  
        if (price >= 0.0001) return price.toFixed(6);
        return price.toFixed(8);                     
    };

    const priceFormatOpts = { type: 'custom', formatter: formatPrice, minMove: 0.00000001 };

    const chart = LightweightCharts.createChart(chartContainer, {
      width: chartContainer.clientWidth,
      height: chartContainer.clientHeight,
      layout: {
        background: { type: 'solid', color: '${backgroundColor}' },
        textColor: '${textColor}',
        fontFamily: "'Inter', sans-serif",
        fontSize: 10,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { visible: false },
      },
      rightPriceScale: {
        visible: true,
        borderVisible: false,
        autoScale: true,
        mode: 1,
        scaleMargins: { top: 0.1, bottom: 0.1 },
      },
      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal,
        vertLine: { color: '${crosshairColor}', width: 1, style: LightweightCharts.LineStyle.Dashed, labelBackgroundColor: '${lineColor}' },
        horzLine: { color: '${crosshairColor}', width: 1, style: LightweightCharts.LineStyle.Dashed, labelBackgroundColor: '${lineColor}' },
      },
      localization: { locale: 'en-US', timeFormatter: formatTime, priceFormatter: formatPrice },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, fixLeftEdge: false, rightOffset: 10 },
      handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
      kineticScroll: { touch: true, mouse: true },
    });

    // --- Series management ---
    let currentType = 'line';
    let activeSeries = null;
    let rawOHLC = [];

    function createLineSeries() {
      return chart.addAreaSeries({
        lineColor: '${lineColor}',
        lineWidth: 2,
        lineType: LightweightCharts.LineType.Curved,
        topColor: '${topColor}',
        bottomColor: '${bottomColor}',
        priceFormat: priceFormatOpts,
      });
    }

    function createCandleSeries() {
      return chart.addCandlestickSeries({
        upColor: '${COLORS.tradeBuy}',
        downColor: '${COLORS.tradeSell}',
        borderUpColor: '${COLORS.tradeBuy}',
        borderDownColor: '${COLORS.tradeSell}',
        wickUpColor: '${COLORS.tradeBuy}',
        wickDownColor: '${COLORS.tradeSell}',
        priceFormat: priceFormatOpts,
      });
    }

    function toLineData(d) { return { time: d.time, value: d.close }; }

    // Start with line
    activeSeries = createLineSeries();

    chart.subscribeClick(() => { chart.clearCrosshairPosition(); });

    new ResizeObserver(entries => {
      if (entries.length === 0 || entries[0].target !== chartContainer) return;
      const r = entries[0].contentRect;
      chart.applyOptions({ width: r.width, height: r.height });
    }).observe(chartContainer);

    let isRequestingMore = false;
    window.loadingComplete = () => { isRequestingMore = false; };
    
    chart.timeScale().subscribeVisibleLogicalRangeChange((logicalRange) => {
      if (logicalRange && logicalRange.from < 10 && !isRequestingMore) {
        isRequestingMore = true;
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'loadMore' }));
      }
    });

    function resetScale() {
      const rs = chart.priceScale('right');
      rs.applyOptions({ autoScale: false });
      rs.applyOptions({ autoScale: true, scaleMargins: { top: 0.1, bottom: 0.1 } });
    }

    // --- Public API ---
    window.setChartType = (type) => {
      if (type === currentType) return;
      const range = chart.timeScale().getVisibleLogicalRange();
      chart.removeSeries(activeSeries);
      currentType = type;
      if (type === 'candle') {
        activeSeries = createCandleSeries();
        activeSeries.setData(rawOHLC);
      } else {
        activeSeries = createLineSeries();
        activeSeries.setData(rawOHLC.map(toLineData));
      }
      resetScale();
      if (range) chart.timeScale().setVisibleLogicalRange(range);
    };

    window.clearData = () => {
      rawOHLC = [];
      activeSeries.setData([]);
      resetScale();
      chart.timeScale().resetTimeScale();
    };

    window.setData = (data) => {
      rawOHLC = data.sort((a, b) => a.time - b.time);
      if (currentType === 'candle') {
        activeSeries.setData(rawOHLC);
      } else {
        activeSeries.setData(rawOHLC.map(toLineData));
      }
      resetScale();
      chart.timeScale().fitContent();
      window.loadingComplete();
    };

    window.prependData = (newData) => {
      const oldRange = chart.timeScale().getVisibleLogicalRange();
      const oldLen = rawOHLC.length;
      rawOHLC = newData.sort((a, b) => a.time - b.time);
      if (currentType === 'candle') {
        activeSeries.setData(rawOHLC);
      } else {
        activeSeries.setData(rawOHLC.map(toLineData));
      }
      if (oldRange) {
        const added = rawOHLC.length - oldLen;
        if (added > 0) {
          chart.timeScale().setVisibleLogicalRange({ from: oldRange.from + added, to: oldRange.to + added });
        }
      }
      window.loadingComplete();
    };

    window.updateLast = (candle) => {
      const idx = rawOHLC.findIndex(d => d.time === candle.time);
      if (idx >= 0) rawOHLC[idx] = candle;
      else rawOHLC.push(candle);
      if (currentType === 'candle') {
        activeSeries.update(candle);
      } else {
        activeSeries.update(toLineData(candle));
      }
    };

    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
  </script>
</body>
</html>
    `;
  }, [
    backgroundColor,
    textColor,
    lineColor,
    topColor,
    bottomColor,
    crosshairColor,
    actualInterval,
  ]);

  const injectedSymbolRef = useRef<string | null>(null);
  const injectedIntervalRef = useRef<string | null>(null);
  const injectedCountRef = useRef(0);

  // When chartHTML changes (interval change), WebView reloads → mark not ready
  useEffect(() => {
    setIsWebViewReady(false);
  }, [chartHTML]);

  // Sync chart type to WebView (no reload needed)
  useEffect(() => {
    if (!isWebViewReady || !webViewRef.current) return;
    webViewRef.current.injectJavaScript(
      `window.setChartType('${chartType}'); true;`,
    );
  }, [chartType, isWebViewReady]);

  // Pagination completion signal
  useEffect(() => {
    if (!isLoadingMore && isWebViewReady) {
      webViewRef.current?.injectJavaScript(
        'if(window.loadingComplete) window.loadingComplete(); true;',
      );
    }
  }, [isLoadingMore, isWebViewReady]);

  // Unified data injection effect
  useEffect(() => {
    if (!webViewRef.current || !isWebViewReady) return;

    const symbolChanged = selectedSymbol !== injectedSymbolRef.current;
    const intervalChanged = selectedInterval !== injectedIntervalRef.current;

    if (symbolChanged || intervalChanged) {
      webViewRef.current.injectJavaScript('window.clearData(); true;');
      injectedSymbolRef.current = selectedSymbol;
      injectedIntervalRef.current = selectedInterval;
      injectedCountRef.current = 0;
      return;
    }

    if (isLoading || !candles || candles.length === 0) return;

    const formattedData = candles.map(c => ({
      time: Math.floor(c.openTime / 1000),
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    if (injectedCountRef.current === 0) {
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.setData(${JSON.stringify(formattedData)}); true;`,
      );
    } else if (candles.length > injectedCountRef.current + 2) {
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.prependData(${JSON.stringify(formattedData)}); true;`,
      );
    } else {
      const lastCandle = formattedData[formattedData.length - 1];
      webViewRef.current.injectJavaScript(
        `window.updateLast(${JSON.stringify(lastCandle)}); true;`,
      );
    }

    injectedCountRef.current = candles.length;
  }, [candles, isWebViewReady, isLoading, selectedSymbol, selectedInterval]);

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
    <View style={styles.outerContainer}>
      <View style={styles.intervalsContainer}>
        <Intervals />
      </View>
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
            <ActivityIndicator size="large" color={COLORS.cyan} />
          </View>
        )}

        {isLoadingMore && isWebViewReady && candles.length > 0 && (
          <View style={styles.paginationLoader}>
            <ActivityIndicator size="small" color={COLORS.cyan} />
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(Chart);

const styles = StyleSheet.create({
  outerContainer: {
    height: verticalScale(200),
    width: '100%',
    position: 'relative',
  },
  intervalsContainer: {
    zIndex: 30,
  },
  container: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
    borderRadius: moderateScale(8),
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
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
