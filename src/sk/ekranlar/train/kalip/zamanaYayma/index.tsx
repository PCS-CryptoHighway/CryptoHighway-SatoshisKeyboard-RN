/**
 * TRAIN · kalıp `zamana-yayma` (P06 · P14) kip seçicisi (R-5) — iOS `SKKalipZamanaYayma.body`. Kip YALNIZ ders
 * sabitlerinden (KARAR 149, `kip.ts`), ders kimliğinden değil; her kip kendi dosyası (TRAIN-ESLIK K2). Yazılan: P06.
 * P14 sabitleri → kendi dilimine dek dürüst iskelet; ikisi gibi de okunmayan sabitler → iskelet (iOS `SKKalipIskeleti`).
 * İçe aktarım döngüsü: kayıt (`../kayit`) yalnız tip olarak alınır, iskelet satırı burada çizilir (tpSlTur emsali).
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../../ekran/SkYuzey';
import { guncelleSozu } from '../../bicim';
import type { KalipBaglami } from '../kayit';
import { p14Mu, yaymaKurulumu } from './kip';
import { KalipP06 } from './P06';

export const KalipZamanaYayma: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const s = baglam.ders.sabitler;
  const k = p14Mu(Object.keys(s)) ? null : yaymaKurulumu(s);
  return k ? <KalipP06 baglam={baglam} kurulum={k} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;
};
