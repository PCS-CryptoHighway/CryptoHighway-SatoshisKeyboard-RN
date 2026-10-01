/**
 * Terminal grafiğinin SAYFASI (A-9) — iOS `TradingChart` (LightweightChartsIOS
 * 4.0.0) karşılığı: 1 dakikalık mumlar + fiyat çizgileri.
 *
 * Kütüphane A-2'nin YEREL varlığıdır: `android/app/src/main/assets/charts/
 * lightweight-charts.standalone.production.js` (4.0.0, iOS'un gömdüğü dosya
 * bayt bayt, tek yer `SURUM.json`). Bu sayfa onu `baseUrl` ile göreli yükler:
 * CDN yok, ağ isteği yok. A-2'nin `grafik.html`i fiyat çizgisi taşımadığı ve
 * o dosya A-2'nin olduğu için terminal kendi sayfasını burada tutar; kütüphane
 * ve sürüm TEK kalır (D7 "tek tercihli sürüm").
 *
 * API `window.skGrafik`: kur(ayar) · veri(mumlar) · guncelle(mum) ·
 * cizgiler(liste). Sayfa hazır olunca `{type:'hazir', surum}` yollar.
 */
export const GRAFIK_TABANI = 'file:///android_asset/charts/';

export const GRAFIK_SAYFASI = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:transparent;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#g{width:100%;height:100%}
</style></head>
<body><div id="g"></div>
<script src="lightweight-charts.standalone.production.js"></script>
<script>
(function(){
'use strict';
var gonder=function(m){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(m));};
var LC=window.LightweightCharts;
if(!LC){gonder({type:'hata',mesaj:'lightweight-charts yuklenemedi'});return;}
var kap=document.getElementById('g');var chart=null,seri=null,a=null,cizgiler=[];
var STIL={duz:0,noktali:1,kesik:2};
var fiyatBicim=function(p){if(p>=10000)return p.toFixed(0);if(p>=1000)return p.toFixed(1);if(p>=100)return p.toFixed(2);if(p>=1)return p.toFixed(4);if(p>=0.01)return p.toFixed(5);return p.toFixed(8);};
var zaman=function(t){var d=new Date(t*1000);return d.toLocaleTimeString(a&&a.yerel||'en-US',{hour:'2-digit',minute:'2-digit',hour12:false});};
var kur=function(ayar){
  a=ayar;if(chart)chart.remove();cizgiler=[];
  chart=LC.createChart(kap,{width:kap.clientWidth,height:kap.clientHeight,
    layout:{background:{type:'solid',color:a.arkaPlan},textColor:a.yazi,fontFamily:a.yaziTipi,fontSize:a.yaziBoyu},
    grid:{vertLines:{color:a.izgara,style:1},horzLines:{color:a.izgara,style:1}},
    rightPriceScale:{borderVisible:false,scaleMargins:{top:0.12,bottom:0.12}},
    timeScale:{borderVisible:false,timeVisible:true,secondsVisible:false,rightOffset:4,tickMarkFormatter:function(t){return zaman(t);}},
    crosshair:{mode:LC.CrosshairMode.Normal,vertLine:{color:a.arti,width:1,style:2,labelBackgroundColor:a.artis},horzLine:{color:a.arti,width:1,style:2,labelBackgroundColor:a.artis}},
    localization:{locale:a.yerel||'en-US',timeFormatter:zaman,priceFormatter:fiyatBicim},
    handleScroll:{horzTouchDrag:true,vertTouchDrag:false,pressedMouseMove:true,mouseWheel:false},
    handleScale:{pinch:true,axisPressedMouseMove:true,mouseWheel:false}});
  seri=chart.addCandlestickSeries({upColor:a.artis,downColor:a.dusus,borderUpColor:a.artis,borderDownColor:a.dusus,wickUpColor:a.artis,wickDownColor:a.dusus,
    priceFormat:{type:'custom',formatter:fiyatBicim,minMove:0.00000001}});
};
new ResizeObserver(function(e){if(!chart||!e.length)return;var r=e[0].contentRect;chart.applyOptions({width:r.width,height:r.height});}).observe(kap);
window.skGrafik={
  kur:kur,
  veri:function(d){if(!seri)return;seri.setData(d);var n=d.length;if(n>60)chart.timeScale().setVisibleLogicalRange({from:n-60,to:n+4});else chart.timeScale().fitContent();},
  guncelle:function(m){if(seri)seri.update(m);},
  cizgiler:function(liste){if(!seri)return;for(var i=0;i<cizgiler.length;i++)seri.removePriceLine(cizgiler[i]);cizgiler=[];
    for(var j=0;j<liste.length;j++){var c=liste[j];cizgiler.push(seri.createPriceLine({price:c.fiyat,color:c.renk,lineWidth:1,lineStyle:STIL[c.stil]||0,axisLabelVisible:true,title:c.baslik}));}}
};
gonder({type:'hazir',surum:LC.version()});
})();
</script></body></html>`;
