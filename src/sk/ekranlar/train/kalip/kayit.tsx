/**
 * Kalıp görünümü sözleşmesi (Blok 519) — iOS `SKKalipGorunumu.swift`.
 *
 * Oynatıcının karar yuvası: dersin kalıbına göre hangi görünüm çizilir. On üç
 * kalıp = Server `TRAIN_KALIPLARI` (RN X66: `sozlesme/uret.mjs` üretir). Bugün
 * yalnız `sinyal-seferi` (P02) gerçek görünümdür; öteki on iki kalıp ve tanınmayan
 * kalıp DÜRÜST YEDEK: tek satır «uygulamayı güncelle» (Onay 217), örnek kart yok,
 * sahte veri yok. Kalıp görünümü HESAP YAPMAZ.
 */
import React from 'react';
import { SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { guncelleSozu } from '../bicim';
import type { TrainHatasi } from '../servis';
import { trainKalipMi } from '../tipler';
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

/**
 * Görünümü olmayan kalıbın yuvası — tek dürüst satır. Sefer AÇIKken çizilir (iOS'ta açıldıysa), o yüzden
 * «oynanabilir ders yok» değil «uygulamayı güncelle» (iOS I-P09c d1).
 */
export const KalipIskeleti: React.FC = () => <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;

/** Kalıp adı → görünüm. Kayıt kapsamlıdır: yeni kalıp tsc'de eksik vaka verir. */
export const KALIP_KAYDI: Record<TrainKalip, React.FC<{ baglam: KalipBaglami }>> = {
  'tp-sl-tur': KalipIskeleti,
  'sinyal-seferi': KalipSinyal,
  cagri: KalipIskeleti,
  bolge: KalipIskeleti,
  'zamana-yayma': KalipIskeleti,
  likidite: KalipIskeleti,
  tasfiye: KalipIskeleti,
  rejim: KalipIskeleti,
  ikili: KalipIskeleti,
  sikisma: KalipIskeleti,
  itki: KalipIskeleti,
  'kabul-ret': KalipIskeleti,
  akis: KalipIskeleti,
};

export const KalipGorunumu: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const k = baglam.ders.kalip;
  const G = trainKalipMi(k) ? KALIP_KAYDI[k] : KalipIskeleti; // tanınmayan kalıp sessiz düşmez
  return <G baglam={baglam} />;
};
