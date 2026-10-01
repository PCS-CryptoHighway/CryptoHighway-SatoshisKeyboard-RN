/**
 * Token mum grafiği (A-25) — A-2'nin FİYAT GRAFİĞİ sayfasını SALT KULLANIR.
 *
 * `FiyatGrafigi` bileşeni veriyi kendisi çeker (`/market/chart` + WS, sembol
 * ile); lansman mumları ise `/sk/launch/:id` yanıtında gelir. Bu yüzden
 * bileşen değil, A-2'nin YEREL sayfası (`GRAFIK_SAYFASI`, lightweight-charts,
 * ağ isteği yok) ve onun `window.grafik` API'si (`kur` · `tip` · `veri`)
 * kullanılır; A-2'nin dosyalarına dokunulmaz. Veri = sunucunun mumları,
 * istemci mum ÜRETMEZ; boşsa sayfa açılmaz, dürüst "NO CANDLES YET".
 *
 * ⚠ iOS farkı (bilinen): iOS `SKMumGrafigi` yerli Canvas'ta açık pozisyonun
 *   GİRİŞ ve LİKİDASYON çizgilerini çizer. A-2 sayfasının fiyat çizgisi API'si
 *   yok → çizgiler bugün grafikte değil, pozisyon kartında satır olarak
 *   (ENTRY · LIQUIDATION) durur. Sayfaya `cizgiler()` eklemek A-2 sahibinin
 *   işi (DURUM notu).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import i18next from 'i18next';
import {
  GRAFIK_KLASORU,
  GRAFIK_SAYFASI,
  type GrafikGorunumu,
} from '../../screens/TerminalScreen/Contents/CryptoContent/components/Chart/FiyatGrafigi';
import { useTema } from '../tema';
import { piyasaT } from './metin';
import { PDurum } from './parcalar';
import type { Mum } from './tipler';

/** iOS `SKMumGrafigi.enFazla`: prototip son 120 mumu çizer. */
export const EN_FAZLA_MUM = 120;

type Props = { mumlar: Mum[]; yukseklik: number; testID?: string };

export const MumGrafigi: React.FC<Props> = ({ mumlar, yukseklik, testID }) => {
  const t = useTema();
  const webRef = useRef<WebView>(null);
  const [hazir, setHazir] = useState(false);
  const [sayfaHatasi, setSayfaHatasi] = useState(false);

  const gorunum = useMemo<GrafikGorunumu>(
    () => ({
      arkaPlan: 'transparent',
      yazi: t.renk.soluk,
      izgara: null,
      cizgi: t.renk.vurgu,
      alanUst: 'transparent',
      alanAlt: 'transparent',
      artis: t.renk.veri,
      dusus: t.renk.zarar,
      artiIsaret: t.renk.soluk,
      egri: false,
      yaziTipi: "'Inter', sans-serif",
      yaziBoyu: 10,
      sagBosluk: 4,
      gorunenCubuk: EN_FAZLA_MUM,
    }),
    [t],
  );
  const ayar = useMemo(
    () => ({ ...gorunum, aralik: '1m', yerel: (i18next.language ?? 'en').startsWith('tr') ? 'tr-TR' : 'en-US' }),
    [gorunum],
  );
  const dizi = useMemo(() => mumlar.slice(-EN_FAZLA_MUM), [mumlar]);

  const calistir = useCallback((js: string) => webRef.current?.injectJavaScript(`${js}; true;`), []);

  useEffect(() => {
    if (!hazir) return;
    calistir(`window.grafik.kur(${JSON.stringify(ayar)})`);
    calistir(`window.grafik.tip("mum")`);
  }, [hazir, ayar, calistir]);

  // Veri değişince tam set (mum sayısı ≤ 120; sıcak yol değil, ≤ 4 Hz okumalar).
  useEffect(() => {
    if (!hazir || dizi.length === 0) return;
    calistir(`window.grafik.veri(${JSON.stringify(dizi)})`);
  }, [hazir, dizi, ayar, calistir]);

  const mesaj = useCallback((e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m?.type === 'hazir') setHazir(true);
      else if (m?.type === 'hata') setSayfaHatasi(true);
    } catch {
      // sayfadan bozuk mesaj: yok sayılır
    }
  }, []);

  if (dizi.length === 0 || sayfaHatasi) {
    return (
      <View testID={testID} style={[stiller.bos, { height: yukseklik }]}>
        <PDurum testID="sk-piyasa-mum-bos" metin={piyasaT('sk.m3.piyasa.grafik.bos', 'NO CANDLES YET')} />
      </View>
    );
  }

  return (
    <View testID={testID} style={{ height: yukseklik }}>
      <WebView
        ref={webRef}
        source={{ uri: GRAFIK_SAYFASI }}
        originWhitelist={['file://*']}
        allowFileAccess
        onShouldStartLoadWithRequest={r => r.url.startsWith(GRAFIK_KLASORU)}
        style={[stiller.web, !hazir && stiller.gizli]}
        scrollEnabled={false}
        bounces={false}
        javaScriptEnabled
        onMessage={mesaj}
        onLoadStart={() => setHazir(false)}
        androidLayerType="hardware"
        nestedScrollEnabled
      />
    </View>
  );
};

const stiller = StyleSheet.create({
  bos: { alignItems: 'center', justifyContent: 'center' },
  web: { flex: 1, backgroundColor: 'transparent' },
  gizli: { opacity: 0 },
});
