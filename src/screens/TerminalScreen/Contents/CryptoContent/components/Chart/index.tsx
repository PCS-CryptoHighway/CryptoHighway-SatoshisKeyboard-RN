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
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../../../../utils/metrics';
import { COLORS } from '../../../../../../theme/colors';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import Intervals from './Intervals';
import Spacer from '../../../../../../components/Spacer';

const Chart = () => {
  const { theme } = useTheme();
  const webViewRef = useRef<WebView>(null);
  
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const selectedInterval = useCryptoContentStore(state => state.selectedInterval);

  const [isWebViewReady, setIsWebViewReady] = useState(false);

  // Re-use existing binance hook. Ensure it supports the intervals we provided ('1m', '1h', etc.).
  const { candles, isLoading, isLoadingMore, loadMore, hasMore } =
    useBinanceChart({
      symbol: selectedSymbol,
      interval: selectedInterval as any, // Cast generic if needed, assuming the hook takes it.
      limit: 300,
    });

  const isDark = theme.mode === 'dark';
  // Use a completely transparent background to blend in with the screen behind it
  const backgroundColor = 'transparent'; 
  const textColor = '#FFFFFF99'; // white 60
  // Hide grid lines according to the screenshot
  const gridColor = 'transparent'; 
  // Line color is Cyan (#20FFEA)
  const lineColor = '#20FFEA';
  const crosshairColor = isDark ? '#4B5563' : '#9CA3AF';
  
  // Custom Gradients for Area Series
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
        const interval = '${selectedInterval}';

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
        vertLines: { color: '${gridColor}', visible: false },
        horzLines: { color: '${gridColor}', visible: false },
      },
      rightPriceScale: {
        visible: true,
        borderVisible: false,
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
        locale: 'en-US',
        timeFormatter: formatTime, 
        priceFormatter: formatPrice,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        fixLeftEdge: false,
        rightOffset: 10,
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
      lineType: LightweightCharts.LineType.Curved,
      topColor: '${topColor}',
      bottomColor: '${bottomColor}',
      priceFormat: {
        type: 'custom',
        formatter: formatPrice,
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
       const rightScale = chart.priceScale('right');
       rightScale.applyOptions({ autoScale: false });
       rightScale.applyOptions({ 
         autoScale: true,
         scaleMargins: { top: 0.1, bottom: 0.1 }
       });
       chart.timeScale().resetTimeScale();
    };

    window.setData = (data) => {
        const sorted = data.sort((a, b) => a.time - b.time);
        lineSeries.setData(sorted);
        
        const rightScale = chart.priceScale('right');
        rightScale.applyOptions({ autoScale: false });
        rightScale.applyOptions({ 
          autoScale: true,
          scaleMargins: { top: 0.1, bottom: 0.1 }
        });
        
        const dataLength = sorted.length;
        if (dataLength >= 60) {
          chart.timeScale().setVisibleLogicalRange({
            from: dataLength - 60,
            to: dataLength + 5
          });
        } else {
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
    topColor,
    bottomColor,
    crosshairColor,
    selectedInterval,
  ]);

  const prevCandlesLength = useRef(0);
  const currentSymbol = useRef(selectedSymbol);

  useEffect(() => {
    if (selectedSymbol !== currentSymbol.current || selectedInterval) {
      currentSymbol.current = selectedSymbol;
      prevCandlesLength.current = 0;

      if (isWebViewReady && webViewRef.current) {
        webViewRef.current.injectJavaScript(`window.clearData(); true;`);
      }
    }
  }, [selectedSymbol, selectedInterval, isWebViewReady]);

  useEffect(() => {
    if (!isLoadingMore && isWebViewReady) {
      webViewRef.current?.injectJavaScript(
        'if(window.loadingComplete) window.loadingComplete(); true;',
      );
    }
  }, [isLoadingMore, isWebViewReady]);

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

    if (prevCandlesLength.current === 0) {
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.setData(${JSON.stringify(formattedData)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    } else if (candles.length > prevCandlesLength.current + 2) {
      formattedData.sort((a, b) => a.time - b.time);
      webViewRef.current.injectJavaScript(
        `window.prependData(${JSON.stringify(formattedData)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    } else {
      const lastCandle = formattedData[formattedData.length - 1];
      webViewRef.current.injectJavaScript(
        `window.updateLast(${JSON.stringify(lastCandle)}); true;`,
      );
      prevCandlesLength.current = candles.length;
    }
  }, [candles, isWebViewReady]);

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
        {/* Intervals floating at the top left */}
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
    height: verticalScale(200), // Decreased height per user request
    width: '100%',
    position: 'relative',
  },
  intervalsContainer: {
    zIndex: 30, // Stay above the chart
  },
  container: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
    borderRadius: moderateScale(8), // Add border radius here instead if removed from outer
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
