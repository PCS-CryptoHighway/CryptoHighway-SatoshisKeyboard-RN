/**
 * TRAIN · kalıp `tp-sl-tur` (P01 · P05 · P11 · P12) kip seçicisi (R-1) — iOS `SKKalipTpSlTur.body` `switch kip`.
 *
 * Kip YALNIZ ders sabitlerinden (`kip.ts`, KARAR 149; ders adı okunmaz). Bu build'de P01 ve P05 kipleri çizilir; seçilen
 * ama henüz yazılmamış kip (P11 · P12) «uygulamayı güncelle» satırı (Onay 217, kalıp kaydının yedeğiyle aynı söz) ·
 * hiçbir kip söylenmiyorsa iOS `SKTpSlKipYok` satırı (`sk.train.kok.kapali`). Kip dilimleri buraya YALNIZ case satırı ekler.
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../../ekran/SkYuzey';
import { t } from '../../dil';
import type { KalipBaglami } from '../kayit';
import { guncelleSozu } from '../../bicim';
import { kipSec } from './kip';
import { KalipP01 } from './P01';
import { KalipP05 } from './P05';
import { KalipP11 } from './P11';

export const KalipTpSlTur: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const kip = kipSec(baglam.ders.sabitler);
  if (!kip) return <SkYuzeyDurumu testID="tpsl-kip-yok" metin={t('sk.train.kok.kapali')} />;
  switch (kip.tur) {
    case 'p01':
      return <KalipP01 baglam={baglam} izgara={kip.izgara} />;
    case 'p05':
      return <KalipP05 baglam={baglam} />;
    case 'p11':
      return <KalipP11 baglam={baglam} kurulum={kip.kurulum} />;
    case 'p12':
      // Kalıp kaydının yedeğiyle aynı satır ve kimlik (`KalipIskeleti`; kayda döngüsel içe aktarım yok).
      return <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;
  }
};
