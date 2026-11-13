/**
 * Terminal grafiğinin SAYFASI (A-9) — iOS `TradingChart` (LightweightChartsIOS
 * 4.0.0) karşılığı: 1 dakikalık geçmiş + fiyat çizgileri.
 *
 * SERİ (X229 · iOS `TradingChart.seriTuru = .alan`, Terminal varsayılanı):
 * AreaSeries — çizgi `ayar.cizgi` (iOS tint `SKTemaHex.veri`), kalınlık 2,
 * dolgu üstte `ayar.alanUst` (tint α 0.3) → altta `ayar.alanAlt` (tint α 0).
 * `/market/chart` dakikada tek nokta verir; mumdan çizilince geçmiş mumlar
 * O = H = L = C (gövdesiz kısa çizgi) oluyordu. RN dakika mumunu tutmaya devam
 * eder (`dakikaMumlari` · `tikIsle`); sayfa seriye yalnız kapanışı yazar
 * (iOS `AreaData(value: close)`).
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
 *
 * EKSEN (K6 · R-K6): fiyat ekseni, artı imleci, son değer ve TP/SL çizgi
 * etiketleri TEK biçimleyiciden — `sayi.ts › EKSEN_JS` (WebView içinde,
 * köprüsüz). Ayraç uygulamanın seçili dilinden (`ayar.yerel`), hane grafik
 * başına sabit: `fiyatBasamagi(son kapanış)`; `$` yok (eksen ölçektir).
 */
import { BASAMAK_JS, EKSEN_JS } from '../../sayi/sayi';
import { GIZLE_JS, GIZLE_PAYI } from '../../sayi/eksenGizle';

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
var EKSEN = ${EKSEN_JS};
var BASAMAK = ${BASAMAK_JS};
var hane=2,ayr=[',','.'];
// X221 (iOS X102 + X208): etiketin arkasına düşen yuvarlak eksen sayısı boş; merkezler = çizgiler + canlı fiyat.
var GZ=(${GIZLE_JS})(),GPAY=${GIZLE_PAYI},gz=GZ.bos,yazilanCanli=null,olcBekliyor=false,sonKapanis=null,cizgiFiyatlari=[];
var fiyatBicim=function(p){return GZ.gizli(p,gz)?'':EKSEN(p,hane,ayr[0],ayr[1]);};
var fiyatBicimi=function(){return {type:'custom',formatter:fiyatBicim,minMove:Math.pow(10,-hane)};};
var gizleOlc=function(){
  olcBekliyor=false;if(!seri)return;
  var m=cizgiFiyatlari.slice();yazilanCanli=sonKapanis;if(sonKapanis!==null)m.push(sonKapanis);
  var g=GZ.olc(seri,m,GPAY);if(!GZ.ayni(g,gz)){gz=g;seri.applyOptions({priceFormat:fiyatBicimi()});}};
var gizleyiPlanla=function(){if(olcBekliyor)return;olcBekliyor=true;requestAnimationFrame(function(){requestAnimationFrame(gizleOlc);});};
var haneKur=function(f){if(typeof f!=='number'||!isFinite(f))return;var h=BASAMAK(f);if(h===hane&&seri)return;hane=h;if(seri)seri.applyOptions({priceFormat:fiyatBicimi()});};
var zaman=function(t){var d=new Date(t*1000);return d.toLocaleTimeString(a&&a.yerel||'en-US',{hour:'2-digit',minute:'2-digit',hour12:false});};
var kur=function(ayar){
  a=ayar;if(chart)chart.remove();cizgiler=[];cizgiFiyatlari=[];gz=GZ.bos;yazilanCanli=null;sonKapanis=null;ayr=a.yerel==='tr-TR'?['.',',']:[',','.'];
  chart=LC.createChart(kap,{width:kap.clientWidth,height:kap.clientHeight,
    layout:{background:{type:'solid',color:a.arkaPlan},textColor:a.yazi,fontFamily:a.yaziTipi,fontSize:a.yaziBoyu},
    grid:{vertLines:{color:a.izgara,style:1},horzLines:{color:a.izgara,style:1}},
    rightPriceScale:{borderVisible:false,scaleMargins:{top:0.12,bottom:0.12}},
    timeScale:{borderVisible:false,timeVisible:true,secondsVisible:false,rightOffset:4,tickMarkFormatter:function(t){return zaman(t);}},
    crosshair:{mode:LC.CrosshairMode.Normal,vertLine:{color:a.arti,width:1,style:2,labelBackgroundColor:a.artis},horzLine:{color:a.arti,width:1,style:2,labelBackgroundColor:a.artis}},
    localization:{locale:a.yerel||'en-US',timeFormatter:zaman,priceFormatter:fiyatBicim},
    handleScroll:{horzTouchDrag:true,vertTouchDrag:false,pressedMouseMove:true,mouseWheel:false},
    handleScale:{pinch:true,axisPressedMouseMove:true,mouseWheel:false}});
  seri=chart.addAreaSeries({lineColor:a.cizgi,topColor:a.alanUst,bottomColor:a.alanAlt,lineWidth:2,priceFormat:fiyatBicimi()});
};
var nokta=function(m){return {time:m.time,value:m.close};};
new ResizeObserver(function(e){if(!chart||!e.length)return;var r=e[0].contentRect;chart.applyOptions({width:r.width,height:r.height});}).observe(kap);
window.skGrafik={
  kur:kur,
  veri:function(d){if(!seri)return;if(d.length)haneKur(d[d.length-1].close);seri.setData(d.map(nokta));var n=d.length;if(n>60)chart.timeScale().setVisibleLogicalRange({from:n-60,to:n+4});else chart.timeScale().fitContent();
    sonKapanis=n?d[n-1].close:null;gizleyiPlanla();},
  // X208: canlı merkez yalnız gizli yuvarlak sayı kümesi değişince yeniden ölçülür — her tikte değil.
  guncelle:function(m){if(!seri)return;seri.update(nokta(m));sonKapanis=m.close;
    if(gz.r>0&&GZ.yenidenYaz(yazilanCanli,m.close,gz.r)){yazilanCanli=m.close;gizleyiPlanla();}},
  cizgiler:function(liste){if(!seri)return;for(var i=0;i<cizgiler.length;i++)seri.removePriceLine(cizgiler[i]);cizgiler=[];
    for(var j=0;j<liste.length;j++){var c=liste[j];cizgiler.push(seri.createPriceLine({price:c.fiyat,color:c.renk,lineWidth:1,lineStyle:STIL[c.stil]||0,axisLabelVisible:true,title:c.baslik}));}
    cizgiFiyatlari=liste.map(function(c){return c.fiyat;});gizleyiPlanla();}
};
gonder({type:'hazir',surum:LC.version()});
})();
</script></body></html>`;
