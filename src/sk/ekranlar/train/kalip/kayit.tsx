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
import type { OnizlemeSorgusu, Sonuc, TrainHatasi } from '../servis';
import { trainKalipMi } from '../tipler';
import type { DersDetay, HamNesne, Sefer, TrainKalip, Tur } from '../tipler';
import { KalipSinyal } from './KalipSinyal';
import { KalipTpSlTur } from './tpSlTur';
import { KalipCagri } from './KalipCagri';
import { KalipLikidite } from './KalipLikidite';
import { KalipBolge } from './KalipBolge';
import { KalipZamanaYayma } from './zamanaYayma';
import { KalipTasfiye } from './KalipTasfiye';
import { KalipRejim } from './KalipRejim';
import { KalipAkis } from './KalipAkis';
import { KalipKabulRet } from './KalipKabulRet';
import { KalipIkili } from './KalipIkili';
import type * as TpSlTur from '../tipler/tp-sl-tur';
import type * as SinyalSeferi from '../tipler/sinyal-seferi';
import type * as Cagri from '../tipler/cagri';
import type * as Bolge from '../tipler/bolge';
import type * as ZamanaYayma from '../tipler/zamana-yayma';
import type * as Likidite from '../tipler/likidite';
import type * as Tasfiye from '../tipler/tasfiye';
import type * as Rejim from '../tipler/rejim';
import type * as Ikili from '../tipler/ikili';
import type * as Sikisma from '../tipler/sikisma';
import type * as Itki from '../tipler/itki';
import type * as KabulRet from '../tipler/kabul-ret';
import type * as Akis from '../tipler/akis';

/**
 * R-P: kalıp başına ayrık birleşim — `kalip` (+ `ders`) alanı hangi Server şeması olduğunu söyler (`tipler/<kalip>.ts`
 * `gorunurEtiketle` / `onizlemeEtiketle` üretir). Sinyal seferinin önizlemesi `GET /sinyaller` içindedir (uç önizlemesi yok);
 * bölge, çağrı ve sinyal seferinin `GET /onizleme` dalı yoktur (Server `onizlemeHandler` o kalıplarda PREVIEW_NOT_FOUND).
 */
export type KalipGorunurDurumu =
  | TpSlTur.Gorunur | SinyalSeferi.Gorunur | Cagri.Gorunur | Bolge.Gorunur | ZamanaYayma.Gorunur | Likidite.Gorunur
  | Tasfiye.Gorunur | Rejim.Gorunur | Ikili.Gorunur | Sikisma.Gorunur | Itki.Gorunur | KabulRet.Gorunur | Akis.Gorunur;
export type KalipOnizlemesi =
  | TpSlTur.Onizleme | ZamanaYayma.Onizleme | Likidite.Onizleme | Tasfiye.Onizleme | Rejim.Onizleme | Ikili.Onizleme
  | Sikisma.Onizleme | Itki.Onizleme | KabulRet.Onizleme | Akis.Onizleme;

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
  /**
   * R-A (iOS `SKKalipBaglami.okumaHatasi`, Blok 535-a): son `GET /sefer` okunamadıysa sebebi — ritim durdu, ekran canlı
   * değil; okununca `null`. Sebebin TEK satırı şerittedir: kalıp kartı aynı sebebi ikinci kez yazmaz.
   */
  okumaHatasi: TrainHatasi | null;
  /** Oyuncunun dokunuşu ya da kalıbın isteği (ör. `seferKapali`): sunucuya yeniden sorar, ritmi baştan kurar. */
  yenidenSor: () => void;
  /**
   * Ekran görünür VE uygulama öndeyken `true` (`useIsFocused` + `AppState`, Blok 527): kalıbın önizleme ritmi yalnız
   * bu iken döner — arkada ya da örtülüyken atılan okuma (P05 «görüldü» damgası) kaçırmayı oyuncu hatasına çevirirdi.
   */
  etkin: boolean;
  /**
   * `GET /sefer/:id/onizleme` (bu seferin): cevabın şeklini kalıbın sözleşmesi sınar — `coz` genelde
   * `v => onizlemeEtiketle(ders.id, v)`. Ritim için `servis.onizlemeRitmi` (yalnız `etkin` iken kurulur).
   */
  onizleme: <T>(coz: (v: unknown) => T | null, sorgu?: OnizlemeSorgusu) => Promise<Sonuc<T>>;
  /** Güncel turun `gorunurDurum`u, ham (sınama kalıbın: `tipler/<kalip>.ts › gorunurEtiketle`); tur yoksa `null`. */
  gorunurDurum: unknown;
  /** Turu sunucu mu açar — ders kartının `sunucuAcar` alanı (Blok 532); kalıp adından TÜRETİLMEZ. */
  sunucuAcar: boolean;
};

/**
 * Görünümü olmayan kalıbın yuvası — tek dürüst satır. Sefer AÇIKken çizilir (iOS'ta açıldıysa), o yüzden
 * «oynanabilir ders yok» değil «uygulamayı güncelle» (iOS I-P09c d1).
 */
export const KalipIskeleti: React.FC = () => <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;

/** Kalıp adı → görünüm. Kayıt kapsamlıdır: yeni kalıp tsc'de eksik vaka verir. */
export const KALIP_KAYDI: Record<TrainKalip, React.FC<{ baglam: KalipBaglami }>> = {
  'tp-sl-tur': KalipTpSlTur,
  'sinyal-seferi': KalipSinyal,
  cagri: KalipCagri,
  bolge: KalipBolge,
  'zamana-yayma': KalipZamanaYayma,
  likidite: KalipLikidite,
  tasfiye: KalipTasfiye,
  rejim: KalipRejim,
  ikili: KalipIkili,
  sikisma: KalipIskeleti,
  itki: KalipIskeleti,
  'kabul-ret': KalipKabulRet,
  akis: KalipAkis,
};

export const KalipGorunumu: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const k = baglam.ders.kalip;
  const G = trainKalipMi(k) ? KALIP_KAYDI[k] : KalipIskeleti; // tanınmayan kalıp sessiz düşmez
  return <G baglam={baglam} />;
};
