/**
 * X221 (iOS X102 + X208 eşi · iOS 7711bdb7 + a5e6e97f, web be7d3d1 + 849c7b3) — grafik ekseninin YUVARLAK sayısı bir
 * etiketin arkasına düşerse boş yazılır: etiketli fiyat çizgileri (`eksenEtiketi !== false`) ve LWC'nin kendi son değer
 * etiketi (canlı fiyat, `lastValueVisible`). Etiketin kendisi (`p === merkez`) ve yuvarlak olmayan değer aynen basılır.
 *
 * Üç LWC sayfası (`train/grafik/sayfa.ts` · `terminal/grafik/grafikSayfasi.ts` · A-2 `grafik.html`) bu metni WebView
 * içinde koşar (köprüsüz, K6-c): `var GZ=(GIZLE_JS)();`. ES5, dışa bağımlılık yok; jest `new Function` ile sınar.
 *
 * - `yuvarlak(p)` — ≤ 4 anlamlı basamak (`Number(p.toPrecision(4)) === p`): log eksende LWC yazısı her böyle sayıya düşebilir.
 * - `gizle(merkezler, c, p2)` — `c` en küçük merkez, `p2` onun `pay` px yukarısının fiyatı → `{G, r}`; `r` 4 anlamlı
 *   basamağa YUKARI (ölçek titreşiminde biçimleyici yeniden yazılmaz).
 * - `gizli(p, g)` — biçimleyicinin sorusu: bu sayı boş mu yazılır.
 * - `olc(seri, merkezler, pay)` — sayfanın kendi ölçeğinde (eşzamanlı) `gizle`.
 * - `yuvarlaklar(L, r)` — `L` merkezinin gizlediği yuvarlak sayılar (kendisi hariç), küçükten büyüğe; `null` = sayılamaz.
 * - `yenidenYaz(yazili, yeni, r)` — canlı tikte merkez YALNIZ gizli küme değişince yeniden ölçülür (her tikte değil); canlı
 *   etiket asla boş kalmaz (yuvarlak yeni fiyat eski kümede var, yenide yok → yazılır).
 * - `ayni(a, b)` — iki gizleme aynı mı (aynıysa seri seçeneği yazılmaz).
 */
export const GIZLE_PAYI = 18;

export const GIZLE_JS = String.raw`function(){
var yuvarlak=function(p){return typeof p==='number'&&isFinite(p)&&Number(p.toPrecision(4))===p;};
var bos={G:[],r:0};
var gizle=function(m,c,p2){
  if(!(c>0)||!isFinite(p2)||!m.length)return bos;
  var r=Math.abs(p2-c)/c;if(!(r>0)||!isFinite(r))return bos;
  var k=Math.pow(10,Math.floor(Math.log(r)/Math.LN10)-3);
  return {G:m.slice().sort(function(x,y){return x-y;}),r:Math.ceil(r/k)*k};};
var gizli=function(p,g){
  if(!g||!g.G.length||!(g.r>0)||!yuvarlak(p))return false;
  for(var i=0;i<g.G.length;i++){if(p!==g.G[i]&&Math.abs(p-g.G[i])<g.G[i]*g.r)return true;}
  return false;};
var olc=function(seri,m,pay){
  var ok=[],i;for(i=0;i<m.length;i++){if(m[i]>0&&isFinite(m[i]))ok.push(m[i]);}
  if(!seri||!ok.length)return bos;
  var c=Math.min.apply(null,ok),y=seri.priceToCoordinate(c);if(y===null)return bos;
  var p2=seri.coordinateToPrice(y-pay);return p2===null?bos:gizle(ok,c,p2);};
var yuvarlaklar=function(L,r){
  if(!(L>0)||!isFinite(L)||!(r>0)||!isFinite(r)||r>=1)return null;
  var alt=L*(1-r),ust=L*(1+r),us=Math.floor(Math.log(alt)/Math.LN10)-3,adim=Math.pow(10,us);
  var n0=Math.ceil(alt/adim),n1=Math.floor(ust/adim);
  if(n1<n0)return [];if(n1-n0>4000)return null;
  var s=[];for(var n=n0;n<=n1;n++){var p=us>=0?n*adim:n/Math.pow(10,-us);
    if(p!==L&&Math.abs(p-L)<L*r&&yuvarlak(p))s.push(p);}
  return s;};
var yenidenYaz=function(yazili,yeni,r){
  if(yazili===null)return true;if(yazili===yeni)return false;
  var a=yuvarlaklar(yazili,r),b=yuvarlaklar(yeni,r);if(!a||!b)return true;
  if(a.length!==b.length)return true;for(var i=0;i<a.length;i++){if(a[i]!==b[i])return true;}return false;};
var ayni=function(a,b){if(a.r!==b.r||a.G.length!==b.G.length)return false;
  for(var i=0;i<a.G.length;i++){if(a.G[i]!==b.G[i])return false;}return true;};
return {bos:bos,yuvarlak:yuvarlak,gizle:gizle,gizli:gizli,olc:olc,yuvarlaklar:yuvarlaklar,yenidenYaz:yenidenYaz,ayni:ayni};
}`;
