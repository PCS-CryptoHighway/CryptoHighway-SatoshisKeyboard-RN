/**
 * CryptoTerminal kökü — Fun ve Ranked'in GÖVDESİ (A-9; iOS `SKTerminalKoku`).
 *
 * Kabuk, üst çubuk, ray, Fun/Ranked pili ve alt kapsül MEVCUT (A-10); terminal
 * yalnız gövdedir: yerleşim B (plan §0.3), jup.ag yoğunluğu (kart içi 10,
 * bölüm arası 8, grafik 240), tek satır sözleşmesi, iki katman kuralı.
 *
 *   MARKETS şeridi → grafik başlığı → grafik (+ fiyat çizgileri) → NEW
 *   POSITION → OPEN POSITIONS (kart → karne) → SIGNED TRADE RECORD →
 *   EQUIPPED KEYBOARD → PERPS · LIVE FLOW
 *
 * KÖK DİSİPLİNİ (M1-D §6): bu gövde fiyatı, saati ve emir formunu OKUMAZ;
 * yüksek frekanslı kaynak yalnız yapraklarda. Kök yalnız yükler, WS'i
 * servise bağlar ve iki kanalı dinler:
 *   · `tepeye`      → gerçek tepeye, animasyonsuz (iOS A4).
 *   · `tekrarBasis` → tepedeyken yenile (`servis.yenile`).
 * Soket her bağlandığında kapalı servis yeniden yüklenir (iOS A1 onarımı:
 * sunucu dönünce terminal "kapalı" kalmasın).
 *
 * iOS'ta bu gövdede ayrıca SK·AI · Fun tahtası · Fun sohbeti · Ranked
 * kulvarı · token karnesi var; A-9'un bu dalı onları taşımıyor (DURUM).
 */
import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useWebSocket } from '../../providers/WebSocketProvider/WebSocketProvider';
import { useSkKaydirma } from '../kabuk/kaydirma';
import { useSkDurum } from '../kabuk/durum';
import { rdl, YERLESIM } from './tema';
import { girdiSayisi } from './bicim';
import { beslemeSaati } from './besleme';
import { useTerminal } from './servis';
import type { TerminalModu } from './sozlesme';
import { fiyatCizgileri } from './grafik/cizgiler';
import { SkTerminalGrafigi } from './grafik/SkTerminalGrafigi';
import { SkGrafikBasligi, SkPazarListesi } from './SkPazarListesi';
import { SkEmirPaneli } from './SkEmirPaneli';
import { SkPozisyonPaneli } from './SkPozisyonPaneli';
import { SkIslemGecmisi } from './SkIslemGecmisi';
import { SkKlavyeYuvasi } from './SkKlavyeYuvasi';
import { SkAkisPaneli } from './SkAkisPaneli';

type Props = { mod: TerminalModu; altPay: number };

export const SkTerminalKoku: React.FC<Props> = ({ mod, altPay }) => {
  const r = rdl();
  const kaydirma = useSkKaydirma('terminal');
  const kaydirici = useRef<ScrollView>(null);
  const tepeye = useSkDurum(s => s.tepeye.terminal);
  const tekrarBasis = useSkDurum(s => s.tekrarBasis.terminal);
  const { durum, subscribeMessages } = useWebSocket();
  const yukle = useTerminal(s => s.yukle);
  const yenile = useTerminal(s => s.yenile);
  const wsMesaji = useTerminal(s => s.wsMesaji);

  useEffect(() => {
    yukle();
  }, [yukle]);

  useEffect(() => subscribeMessages(m => wsMesaji(m)), [subscribeMessages, wsMesaji]);

  useEffect(() => {
    beslemeSaati.soketDegisti(durum);
    if (durum === 'acik' && useTerminal.getState().acik === false) yenile();
  }, [durum, yenile]);

  const ilkTepe = useRef(tepeye);
  useEffect(() => {
    if (tepeye === ilkTepe.current) return;
    kaydirici.current?.scrollTo({ y: 0, animated: false });
  }, [tepeye]);

  const ilkBasis = useRef(tekrarBasis);
  useEffect(() => {
    if (tekrarBasis === ilkBasis.current) return;
    yenile();
  }, [tekrarBasis, yenile]);

  return (
    <ScrollView
      ref={kaydirici}
      testID={`sk-terminal-${mod}`}
      {...kaydirma}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.govde, { paddingBottom: altPay + YERLESIM.yan }]}
    >
      <SkPazarListesi />
      <SkGrafikBasligi />
      <GrafikYapragi />
      <SkEmirPaneli mod={mod} />
      <SkPozisyonPaneli />
      <SkIslemGecmisi />
      <SkKlavyeYuvasi />
      <SkAkisPaneli />
    </ScrollView>
  );
};

/** Grafik + çizgileri: seçili piyasa, açık pozisyonlar ve form TP/SL'yi okuyan yaprak. */
const GrafikYapragi: React.FC = () => {
  const r = rdl();
  const sembol = useTerminal(s => s.emir.sembol);
  const pozisyonlar = useTerminal(s => s.pozisyonlar);
  const tpMetni = useTerminal(s => s.emir.tpMetni);
  const slMetni = useTerminal(s => s.emir.slMetni);
  const cizgiler = fiyatCizgileri(
    sembol,
    pozisyonlar,
    { tp: girdiSayisi(tpMetni), sl: girdiSayisi(slMetni) },
    { amber: r.amber, zarar: r.zarar, veri: r.veri, soluk: r.soluk },
  );
  return <SkTerminalGrafigi sembol={sembol} cizgiler={cizgiler} />;
};

const styles = StyleSheet.create({
  govde: { paddingHorizontal: YERLESIM.yan, gap: YERLESIM.bolum },
});
