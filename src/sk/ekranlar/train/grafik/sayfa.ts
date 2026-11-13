/**
 * TRAIN GRAFİĞİNİN SAYFASI (R-B · Blok 573) — iOS `TradingChart` (LightweightChartsIOS 4.0.0) + `SKTrainGrafigi`
 * katmanları, TEK WebView içinde.
 *
 * Kütüphane terminalinkiyle aynı YEREL dosya (`android/app/src/main/assets/charts/lightweight-charts.standalone.
 * production.js`, 4.0.0 iOS'la bayt-aynı, tek yer `SURUM.json`); `GRAFIK_TABANI` ile göreli yüklenir, ağ yok. Terminal
 * sayfası (`terminal/grafik/grafikSayfasi.ts`) ve A-2'nin `grafik.html`i DEĞİŞMEZ — Train kendi sayfasını tutar.
 *
 * KATMANLAR SAYFANIN İÇİNDE (plan R4 · spike ölçümü `__tests__/grafik.test.tsx` başlığında): bant dolgusu (b1),
 * değme noktası (b3), ▲/▼ olay mumu (b4), dikey zaman çizgisi + karar noktası (b6) bir SVG örtüsüne çizilir; konum
 * motorun KENDİ ölçeğinden (`priceToCoordinate` · `timeToCoordinate` · sağ eksen `width()`), aynı karede. RN yalnız
 * veri yollar: köprü tik başına bir yazım, katman başına sıfır tur. P04 sürüklemesi (b5) için sayfa her yerleşimde
 * ölçeğin iki ucunu bildirir (`olcek`), RN dokunuşu köprüsüz fiyata çevirir (`kopru.ts › TrainGrafikCevirici`).
 *
 * iOS'tan birebir: log fiyat ekseni · `fixLeftEdge`/`fixRightEdge` · fiyat ekseni dikey sürüklemesi KAPALI
 * (`axisPressedMouseMove.price: false`, `lwc_dikey_guard` L6) · panelde dikey sürükleme sayfanın (`vertTouchDrag:
 * false`) · mum `borderVisible: false` · çizgi kipi 2 pt · hacim bindirme ölçeği (alt %20, ana ölçek alttan %25) +
 * sunucunun ortalama çizgisi · fiyat çizgileri kimliğe göre fark + otomatik ölçeğe katılır (544-b) · eksen K6
 * biçimleyicisi (`sayi.ts › EKSEN_JS`, terminalin aynısı).
 *
 * API `window.skTrain`: kur(ayar) · veri(mumlar) · guncelle(mum) · renk(r) · cizgiler(liste) · katman(k) ·
 * fiyat(id, y) · ping(n). Sayfa → RN: hazir · olcek · fiyat · pong · olcum · hata.
 */
import { BASAMAK_JS, EKSEN_JS } from '../../../sayi/sayi';
import { GIZLE_JS, GIZLE_PAYI } from '../../../sayi/eksenGizle';
import { GRAFIK_TABANI } from '../../../terminal/grafik/grafikSayfasi';

export { GRAFIK_TABANI };

/**
 * Katmanın saf yerleşim işlevleri — `sunum.ts`in JS eşi (WebView içinde koşar). `grafik.test.tsx` bu metni
 * değerlendirip aynı vektörlerde `sunum.ts` ile BİREBİR karşılaştırır (sayi.test S4 emsali).
 */
export const KATMAN_JS = `{
konum:function(y1,y2){return {y:Math.min(y1,y2),yukseklik:Math.max(1,Math.abs(y1-y2))};},
kirp:function(k,h){var u=Math.max(0,k.y),a=Math.min(h,k.y+k.yukseklik);if(!(h>0)||!(a>u))return null;return {y:u,yukseklik:a-u};},
ekranDisi:function(k,h){if(!(h>0))return null;if(k.y+k.yukseklik<=0)return 'ust';if(k.y>=h)return 'alt';return null;},
isaretFiyati:function(z,yukari,m){for(var i=0;i<m.length;i++){if(m[i].acilis===z)return yukari?m[i].high:m[i].low;}return null;},
baslangicMumlari:function(son,a){if(!(son>0)||a.length<son)return null;var i=a.length-son;return {ilk:a[i],onceki:i>0?a[i-1]:null};},
barMumlari:function(bar,a){var i=a.indexOf(bar);if(i<0)return null;return {ilk:a[i],onceki:i>0?a[i-1]:null};},
isaretY:function(uc,yukari,pay,c,etiket){var y=yukari?uc-pay:uc+pay;var yari=etiket/2+pay/2;for(var n=0;n<c.length;n++){var b=null;for(var j=0;j<c.length;j++){if(Math.abs(c[j]-y)<yari){b=c[j];break;}}if(b===null)break;y=yukari?b-yari:b+yari;}return y;},
dikeyAcilis:function(z,s){if(!(s>0))return null;var a=Math.floor(z/s)*s;return {acilis:a,kesir:(z-a)/s};},
dikeyX:function(x0,x1,k){return x1===null?x0:x0+(x1-x0)*k;},
olcekAraligi:function(f){var g=[];for(var i=0;i<f.length;i++){if(isFinite(f[i])&&f[i]>0)g.push(f[i]);}if(!g.length)return null;return {alt:Math.min.apply(null,g),ust:Math.max.apply(null,g)};},
hacimYuksek:function(v,o){return o!==null&&v>o;}
}`;

/**
 * iOS `SKOlcekKapsami.betik` (544-b): LWC'nin otomatik ölçeği fiyat çizgilerini kapsamaz → ana serinin
 * `autoscaleInfoProvider`ı çizgilerin aralığını tabana katar; aralık yoksa tabanı değiştirmeyen işlev. Taban `null`
 * (görünür veri yok) ise `null` kalır. Test bu işlevi iOS betiğiyle aynı tabanlarda karşılaştırır.
 */
export const OLCEK_JS = `function(r){if(r===null)return function(b){return b();};return function(b){var x=b();if(x===null||!x.priceRange)return x;\
x.priceRange.minValue=Math.min(x.priceRange.minValue,r.alt);x.priceRange.maxValue=Math.max(x.priceRange.maxValue,r.ust);return x;};}`;

/** LWC çizgi stili: düz 0 · noktalı 1 · kesik 2 (iOS `.solid` · `.dotted` · `.dashed`). */
const CIZGI_STILI = `{duz:0,noktali:1,kesik:2}`;

export const TRAIN_SAYFASI = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:transparent;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#k{position:absolute;left:0;top:0;width:100%;height:100%}
#s{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}
</style></head>
<body><div id="k"></div><svg id="s" xmlns="http://www.w3.org/2000/svg"></svg>
<script src="lightweight-charts.standalone.production.js"></script>
<script>
(function(){
'use strict';
var gonder=function(m){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(m));};
var LC=window.LightweightCharts;
if(!LC){gonder({type:'hata'});return;}
var kap=document.getElementById('k'),svg=document.getElementById('s'),NS='http://www.w3.org/2000/svg';
var K=${KATMAN_JS};
var STIL=${CIZGI_STILI};
var KAPSAM=${OLCEK_JS};
var EKSEN=${EKSEN_JS};
var BASAMAK=${BASAMAK_JS};
var GZ=(${GIZLE_JS})(),GPAY=${GIZLE_PAYI};
var chart=null,seri=null,hacimSeri=null,hacimCizgi=null,a=null,hane=2,ayr=[',','.'];
var cizgiler={},olcekBetigi=null,mumlar=[],katman={bantlar:[],noktalar:[],dikeyler:[],isaretler:[]},renk=null,sonOlcek='',bekliyor=false;
// X221 (iOS X102 + X208): etiketin arkasına düşen yuvarlak eksen sayısı boş; merkezler = etiketli çizgiler + canlı fiyat.
var gz=GZ.bos,yazilanCanli=null,olcBekliyor=false;
var fiyatBicim=function(p){return GZ.gizli(p,gz)?'':EKSEN(p,hane,ayr[0],ayr[1]);};
var fiyatBicimi=function(){return {type:'custom',formatter:fiyatBicim,minMove:Math.pow(10,-hane)};};
var iki=function(n){return (n<10?'0':'')+n;};
var saat=function(d){return iki(d.getHours())+':'+iki(d.getMinutes());};
var yer=function(){return a&&a.yerel||'en-US';};
var tikEtiketi=function(t,tur){var d=new Date(t*1000);
  if(tur===0)return String(d.getFullYear());
  if(tur===1)return d.toLocaleDateString(yer(),{month:'short'});
  if(tur===2)return String(d.getDate());
  return saat(d);};
var anEtiketi=function(t){var d=new Date(t*1000);return d.toLocaleDateString(yer(),{day:'numeric',month:'short',year:'2-digit'})+' '+saat(d);};
var anaSeri=function(){return seri;};
var mumVerisi=function(m){return a.seri==='cizgi'?{time:m.acilis,value:m.close}:{time:m.acilis,open:m.open,high:m.high,low:m.low,close:m.close};};
var hacimRengi=function(v){var h=a.hacim;return K.hacimYuksek(v,h.ortalama)?renk.hacimYuksek:renk.hacimDusuk;};
var hacimVerisi=function(m){return {time:m.acilis,value:m.hacim,color:hacimRengi(m.hacim)};};
var gizleOlc=function(){
  olcBekliyor=false;if(!seri)return;
  var m=[],id,n=mumlar.length;for(id in cizgiler){if(cizgiler[id].etiket)m.push(cizgiler[id].fiyat);}
  yazilanCanli=n?mumlar[n-1].close:null;if(yazilanCanli!==null)m.push(yazilanCanli);
  var g=GZ.olc(seri,m,GPAY);if(!GZ.ayni(g,gz)){gz=g;seri.applyOptions({priceFormat:fiyatBicimi()});}};
// Ölçek setData'dan sonraki karede oturur; ölçüm ondan sonraki karede (iOS: bir runloop turu ertelenir).
var gizleyiPlanla=function(){if(olcBekliyor)return;olcBekliyor=true;requestAnimationFrame(function(){requestAnimationFrame(gizleOlc);});};
var haneKur=function(f){if(typeof f!=='number'||!isFinite(f))return;var h=BASAMAK(f);if(h===hane)return;hane=h;if(seri)seri.applyOptions({priceFormat:fiyatBicimi()});};

var kur=function(ayar){
  a=ayar;renk=ayar.renk;ayr=a.yerel==='tr-TR'?['.',',']:[',','.'];
  if(chart)chart.remove();chart=null;seri=null;hacimSeri=null;hacimCizgi=null;cizgiler={};olcekBetigi=null;sonOlcek='';gz=GZ.bos;yazilanCanli=null;
  chart=LC.createChart(kap,{width:kap.clientWidth,height:kap.clientHeight,
    layout:{background:{type:'solid',color:'transparent'},textColor:a.yazi,fontFamily:a.yaziTipi,fontSize:a.yaziBoyu},
    grid:{vertLines:{color:a.izgara},horzLines:{color:a.izgara}},
    rightPriceScale:{autoScale:true,mode:LC.PriceScaleMode.Logarithmic,borderVisible:false},
    timeScale:{fixLeftEdge:true,fixRightEdge:true,borderVisible:false,timeVisible:true,tickMarkFormatter:tikEtiketi},
    localization:{locale:yer(),timeFormatter:anEtiketi,priceFormatter:fiyatBicim},
    handleScale:{axisPressedMouseMove:{time:true,price:false}},
    handleScroll:{vertTouchDrag:false}});
  if(a.seri==='cizgi'){seri=chart.addLineSeries({color:renk.yukselen,lineWidth:2,priceFormat:fiyatBicimi()});}
  else{seri=chart.addCandlestickSeries({upColor:renk.yukselen,downColor:renk.dusen,wickVisible:true,borderVisible:false,
    wickUpColor:renk.yukselen,wickDownColor:renk.dusen,priceFormat:fiyatBicimi()});}
  if(a.hacim){
    hacimSeri=chart.addHistogramSeries({lastValueVisible:false,priceScaleId:'hacim',priceLineVisible:false,priceFormat:{type:'volume'}});
    chart.priceScale('hacim').applyOptions({scaleMargins:{top:a.hacimOlcegi.ust,bottom:a.hacimOlcegi.alt}});
    chart.priceScale('right').applyOptions({scaleMargins:{top:a.anaOlcek.ust,bottom:a.anaOlcek.alt}});
  }
  chart.timeScale().subscribeVisibleLogicalRangeChange(planla);
  planla();
};

var hacimCizgisiKur=function(){
  if(!hacimSeri)return;
  if(hacimCizgi){hacimSeri.removePriceLine(hacimCizgi);hacimCizgi=null;}
  var o=a.hacim.ortalama;
  if(o!==null)hacimCizgi=hacimSeri.createPriceLine({price:o,color:renk.ortalama,lineWidth:1,lineStyle:2,lineVisible:true,axisLabelVisible:false,title:a.hacim.baslik});
};

var veri=function(d){
  if(!seri)return;
  mumlar=d;
  if(d.length)haneKur(d[d.length-1].close);
  seri.setData(d.map(mumVerisi));
  if(hacimSeri){hacimSeri.setData(d.map(hacimVerisi));hacimCizgisiKur();}
  chart.timeScale().fitContent();
  planla();
  gizleyiPlanla();
};

var guncelle=function(m){
  if(!seri)return;
  var n=mumlar.length;
  if(n&&mumlar[n-1].acilis===m.acilis)mumlar[n-1]=m;else mumlar.push(m);
  seri.update(mumVerisi(m));
  if(hacimSeri)hacimSeri.update(hacimVerisi(m));
  planla();
  // X208: canlı merkez yalnız gizli yuvarlak sayı kümesi değişince yeniden ölçülür — her tikte değil.
  if(gz.r>0&&GZ.yenidenYaz(yazilanCanli,m.close,gz.r)){yazilanCanli=m.close;gizleyiPlanla();}
};

var renkYaz=function(r){
  renk=r;if(!seri)return;
  if(a.seri==='cizgi')seri.applyOptions({color:r.yukselen});
  else seri.applyOptions({upColor:r.yukselen,downColor:r.dusen,wickUpColor:r.yukselen,wickDownColor:r.dusen});
  if(hacimSeri){hacimSeri.setData(mumlar.map(hacimVerisi));hacimCizgisiKur();}
  planla();
};

var olcekKapsa=function(fiyatlar){
  var r=K.olcekAraligi(fiyatlar);
  if(r===null&&olcekBetigi===null)return;
  var anahtar=r===null?'ozdes':r.alt+'|'+r.ust;
  if(anahtar===olcekBetigi)return;
  olcekBetigi=anahtar;
  seri.applyOptions({autoscaleInfoProvider:KAPSAM(r)});
  var n=mumlar.length;if(n)seri.update(mumVerisi(mumlar[n-1]));
};

var cizgileriYaz=function(liste){
  if(!seri)return;
  var istenen={},i,c,v,id;
  for(i=0;i<liste.length;i++)istenen[liste[i].id]=true;
  for(id in cizgiler){if(!istenen[id]){seri.removePriceLine(cizgiler[id].cizgi);delete cizgiler[id];}}
  for(i=0;i<liste.length;i++){c=liste[i];
    v={price:c.fiyat,color:c.renk,lineWidth:1,lineStyle:STIL[c.stil]||0,lineVisible:true,axisLabelVisible:c.eksenEtiketi!==false,title:c.baslik};
    var anahtar=JSON.stringify(v);
    if(cizgiler[c.id]){if(cizgiler[c.id].anahtar!==anahtar){cizgiler[c.id].cizgi.applyOptions(v);cizgiler[c.id].anahtar=anahtar;}}
    else cizgiler[c.id]={cizgi:seri.createPriceLine(v),anahtar:anahtar,fiyat:c.fiyat};
    cizgiler[c.id].fiyat=c.fiyat;cizgiler[c.id].etiket=v.axisLabelVisible;}
  olcekKapsa(liste.map(function(x){return x.fiyat;}));
  planla();
  gizleyiPlanla();
};

function planla(){if(bekliyor)return;bekliyor=true;requestAnimationFrame(function(){bekliyor=false;yerlestir();});}

var el=function(ad,oz){var e=document.createElementNS(NS,ad);for(var k in oz)e.setAttribute(k,oz[k]);return e;};
var yazi=function(metin,oz){var e=el('text',oz);e.setAttribute('font-family',a.rozet.aile);e.setAttribute('font-size',a.rozet.boyu);
  e.setAttribute('font-weight',a.rozet.agirlik);e.textContent=metin;return e;};

function yerlestir(){
  if(!chart||!seri||!a)return;
  var t0=a.olcum?performance.now():0;
  var W=kap.clientWidth,H=kap.clientHeight,alan=Math.max(0,H-a.zamanPayi),ts=chart.timeScale();
  var x=function(t){var v=ts.timeToCoordinate(t);return v===null?null:v;};
  var y=function(p){var v=seri.priceToCoordinate(p);return v===null?null:v;};
  var acilislar=mumlar.map(function(m){return m.acilis;});
  var parca=document.createDocumentFragment(),i;
  var B=katman.bantlar,N=katman.noktalar,S=katman.isaretler,D=katman.dikeyler;
  var eksen=B.length?chart.priceScale('right').width():0;
  for(i=0;i<B.length;i++){var b=B[i],y1=y(b.ust),y2=y(b.alt);if(y1===null||y2===null)continue;
    var k=K.konum(y1,y2),kes=K.kirp(k,alan);
    if(kes){var m=(b.baslangicSn!=null?K.barMumlari(b.baslangicSn,acilislar):null)||(b.sonMumSayisi!=null?K.baslangicMumlari(b.sonMumSayisi,acilislar):null);
      var bx=0;if(m&&m.onceki!==null){var xa=x(m.ilk),xb=x(m.onceki);if(xa!==null&&xb!==null)bx=Math.max(0,(xb+xa)/2);}
      parca.appendChild(el('rect',{x:bx,y:kes.y,width:Math.max(0,W-eksen-bx),height:kes.yukseklik,fill:b.renk,'fill-opacity':b.dolguOpakligi}));}
    else if(b.etiket){var yon=K.ekranDisi(k,alan);
      if(yon)parca.appendChild(yazi(b.etiket+(yon==='ust'?' \\u2191':' \\u2193'),{x:a.etiketSol,y:yon==='ust'?a.etiketUst:alan,fill:b.renk,
        'dominant-baseline':yon==='ust'?'hanging':'text-after-edge'}));}}
  for(i=0;i<N.length;i++){var n=N[i],ny=y(n.fiyat),nx=x(n.zamanSn);
    if(ny!==null&&nx!==null&&ny>=0&&ny<=alan)parca.appendChild(el('circle',{cx:nx,cy:ny,r:a.noktaCapi/2,fill:n.renk}));}
  if(S.length){var cy=[],id,olculen=[];
    for(i=0;i<S.length;i++){var f=K.isaretFiyati(S[i].zamanSn,S[i].yukari,mumlar);if(f!==null)olculen.push([S[i],f]);}
    if(olculen.length)for(id in cizgiler){var c=y(cizgiler[id].fiyat);if(c!==null)cy.push(c);}
    for(i=0;i<olculen.length;i++){var s=olculen[i][0],uc=y(olculen[i][1]),sx=x(s.zamanSn);
      if(uc===null||sx===null||uc<0||uc>alan)continue;
      parca.appendChild(yazi(s.yukari?'\\u25B2':'\\u25BC',{x:sx,y:K.isaretY(uc,s.yukari,a.isaretPayi,cy,a.cizgiEtiketi),fill:s.renk,
        'text-anchor':'middle','dominant-baseline':'central'}));}}
  for(i=0;i<D.length;i++){var d=D[i],da=K.dikeyAcilis(d.zamanSn,d.aralikSn);if(!da)continue;
    var x0=x(da.acilis);if(x0===null)continue;
    var dx=K.dikeyX(x0,x(da.acilis+d.aralikSn),da.kesir);if(dx<0||dx>W)continue;
    parca.appendChild(el('line',{x1:dx,y1:0,x2:dx,y2:H,stroke:d.renk,'stroke-width':a.dikeyKalinlik,'stroke-dasharray':a.dikeyKesik}));
    if(d.noktaFiyati!=null){var dy=y(d.noktaFiyati);if(dy!==null&&dy>=0&&dy<=H)parca.appendChild(el('circle',{cx:dx,cy:dy,r:a.noktaCapi/2,fill:d.renk}));}}
  while(svg.firstChild)svg.removeChild(svg.firstChild);
  svg.appendChild(parca);
  var pUst=seri.coordinateToPrice(0),pAlt=seri.coordinateToPrice(alan);
  var o=JSON.stringify([pUst,pAlt,alan,eksen,W,H]);
  if(o!==sonOlcek){sonOlcek=o;gonder({type:'olcek',pUst:pUst,pAlt:pAlt,alan:alan,w:W,h:H});}
  if(a.olcum)gonder({type:'olcum',ms:performance.now()-t0,katman:B.length+N.length+S.length+D.length});
}

new ResizeObserver(function(e){if(!chart||!e.length)return;var r=e[0].contentRect;chart.applyOptions({width:r.width,height:r.height});planla();}).observe(kap);

window.skTrain={
  kur:kur,veri:veri,guncelle:guncelle,renk:renkYaz,cizgiler:cizgileriYaz,
  katman:function(k){katman=k;planla();},
  fiyat:function(id,yy){gonder({type:'fiyat',id:id,fiyat:seri?seri.coordinateToPrice(yy):null});},
  ping:function(n){gonder({type:'pong',n:n});}
};
gonder({type:'hazir',surum:LC.version()});
})();
</script></body></html>`;
