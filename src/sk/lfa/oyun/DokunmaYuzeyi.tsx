/**
 * Tam ekran dokunma yüzeyi (X114-D4-1; iOS `MultiTouchTapView` L565–582).
 *
 * Ekranın her yeri vurulur: 4 parmağa kadar; parmak kalkınca ≥ 30 dp hareket Dash
 * (`sendDash`, ağır titreşim), değilse Normal (`sendNormal`, orta titreşim). Durum yok:
 * parmak izi bir ref'te tutulur, dokunuş ekranı yeniden çizdirmez (iOS `LFATapScratch`).
 * Yüzey en altta durur; ray ve öteki dokunulan öğeler ondan sonra çizilir.
 * Her vuruş (Blok 563): APS damgası (iOS `recordTap`) ve halkaların yön çevirip içine girmesi
 * (iOS `triggerPump` → `.chwWarpPulse`) — ikisi de React durumu yazmaz.
 */
import React, { useRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import { fx } from '../../fx/fx';
import { skT } from '../../kabuk/dil';
import { ParmakIzci } from './dokunma';
import { kocDokunus } from './koc/KocKatmani';
import { odaDokunus } from './oda/OdaAurasi';
import { amblemDokunus } from './oda/Amblem';
import { apsKaydet } from './aps';

export const DokunmaYuzeyi: React.FC = () => {
  const izci = useRef(new ParmakIzci()).current;

  const basla = (e: GestureResponderEvent) => {
    for (const d of e.nativeEvent.changedTouches) izci.basla(String(d.identifier), d.pageX, d.pageY);
  };
  const bitir = (e: GestureResponderEvent) => {
    for (const d of e.nativeEvent.changedTouches) {
      const tur = izci.bitir(String(d.identifier), d.pageX, d.pageY);
      if (tur === 'kaydirma') {
        fx.his('heavy');
        useLFAStore.getState().sendDash();
        kocDokunus();
        odaDokunus();
        apsKaydet();
        amblemDokunus(true);
      } else if (tur === 'dokunus') {
        fx.his('medium');
        useLFAStore.getState().sendNormal();
        kocDokunus();
        odaDokunus();
        apsKaydet();
        amblemDokunus(true);
      }
    }
  };
  const iptal = (e: GestureResponderEvent) => {
    for (const d of e.nativeEvent.changedTouches) izci.iptal(String(d.identifier));
  };

  return (
    <View
      testID="lfa-oyun-yuzey"
      accessibilityLabel={skT('sk.cip.lfa.play', 'LFA PLAY')}
      style={StyleSheet.absoluteFill}
      onTouchStart={basla}
      onTouchEnd={bitir}
      onTouchCancel={iptal}
    />
  );
};
