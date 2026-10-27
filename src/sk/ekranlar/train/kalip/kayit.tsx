/**
 * Kalıp görünümü sözleşmesi (Blok 519) — iOS `SKKalipGorunumu.swift`.
 *
 * Oynatıcının karar yuvası: dersin kalıbına göre hangi görünüm çizilir. Yedi
 * kalıp = Server `TRAIN_KALIPLARI`. Bugün yalnız `sinyal-seferi` (P02) gerçek
 * görünümdür (iOS'la aynı); öteki altısı iOS'taki gibi DÜRÜST İSKELET: tek
 * satır, örnek kart yok, sahte veri yok. Kalıp görünümü HESAP YAPMAZ.
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { t } from '../dil';
import type { TrainHatasi } from '../servis';
import type { DersDetay, HamNesne, Sefer, TrainKalip, Tur } from '../tipler';
import { KalipSinyal } from './KalipSinyal';

/** Oynatıcının kalıba verdiği her şey; tur açma ve karar verme oynatıcıdadır. */
export type KalipBaglami = {
  ders: DersDetay;
  sefer: Sefer;
  /** Açık ya da son tur; sefer başında `null`. */
  tur: Tur | null;
  /** `POST /sefer/:id/tur` — `null` = açıldı. */
  turAc: (karar: HamNesne) => Promise<TrainHatasi | null>;
  /** `POST /tur/:id/karar` — `null` = kabul edildi. */
  kararVer: (turId: string, karar: HamNesne) => Promise<TrainHatasi | null>;
};

/** Henüz yazılmamış kalıbın yuvası — tek dürüst satır (iOS `SKKalipIskeleti`). */
export const KalipIskeleti: React.FC = () => <SkYuzeyDurumu testID="train-kalip-iskelet" metin={t('sk.train.kok.kapali')} />;

/** Kalıp adı → görünüm. Kayıt kapsamlıdır: yeni kalıp tsc'de eksik vaka verir. */
export const KALIP_KAYDI: Record<TrainKalip, React.FC<{ baglam: KalipBaglami }>> = {
  'tp-sl-tur': KalipIskeleti,
  'sinyal-seferi': KalipSinyal,
  cagri: KalipIskeleti,
  bolge: KalipIskeleti,
  'zamana-yayma': KalipIskeleti,
  likidite: KalipIskeleti,
  tasfiye: KalipIskeleti,
};

export const KalipGorunumu: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const G = KALIP_KAYDI[baglam.ders.kalip];
  return <G baglam={baglam} />;
};
