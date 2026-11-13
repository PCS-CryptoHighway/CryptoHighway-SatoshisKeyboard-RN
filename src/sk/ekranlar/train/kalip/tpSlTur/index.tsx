/**
 * TRAIN · kalıp `tp-sl-tur` (P01 · P05 · P11 · P12) kip seçicisi (R-1) — iOS `SKKalipTpSlTur.body` `switch kip`.
 *
 * Kip YALNIZ ders sabitlerinden (`kip.ts`, KARAR 149; ders adı okunmaz). Dört kip de çizilir (R-1 P01 · R-2 P05 · R-11 P11 ·
 * R-12 P12); START'ı açan liste ayrı (`kip.ts RN_OYNANAN_KIPLER`, Server'da yayında olanlar) · hiçbir kip söylenmiyorsa iOS
 * `SKTpSlKipYok` satırı (`sk.train.kok.kapali`). Kip dilimleri buraya YALNIZ case satırı ekler.
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../../ekran/SkYuzey';
import { t } from '../../dil';
import type { KalipBaglami } from '../kayit';
import { kipSec } from './kip';
import { KalipP01 } from './P01';
import { KalipP05 } from './P05';
import { KalipP11 } from './P11';
import { KalipP12 } from './P12';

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
      return <KalipP12 baglam={baglam} />;
  }
};
