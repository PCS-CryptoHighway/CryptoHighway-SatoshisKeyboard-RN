/**
 * Kaydırma SICAK YOLU (A-10) — iOS `NavigatorKuculmesi.skKabuk` + `SKUstKayma`.
 *
 * İki kanal, ikisi de reanimated paylaşılan değer (JS iş parçacığına yayın YOK):
 *   · `kucul`  (0 tam · 1 küçük) — alt kapsül ×0,84'e küçülür (Reader 2026-09-25,
 *     Instagram kaydı, 736 kare). Eşik 8 pt, yalnız parmak ekrandayken; yukarı
 *     kaydırmanın ilk karesinde büyür. TEK değer (görünen dünya; dünya
 *     değişince sıfırlanır).
 *   · `ustOfset` — üst çubuk + ray içerikle 1:1 kayar (hüküm 37; tavan 240).
 *     DÜNYA BAŞINA değer (sk-gezinme A1: beş çubuk beş değer).
 *
 * ⚠ CH KÖKLERİ BUGÜN BU KANALA BAĞLI DEĞİL: `ProScreen`, `TerminalScreen`,
 *   `LFAScreen` kendi `ScrollView`larını taşır ve o dosyalar A-10'un değil
 *   (A-12 ekran göçü). iOS 17.6 dalı gibi: çubuk sabit, cam yine cam — KAYIP
 *   YOK. SK'nin kendi kökleri (`SkBekleyenDunya`) `useSkKaydirma()` ile
 *   bağlıdır; A-12 göçünde CH kökleri aynı hook'u alır.
 */
import { useCallback, useMemo } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import {
  makeMutable,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { HAREKET } from './tema';
import type { SkDunyaAdi } from './sozlesme';

/** Küçülme eşiği (pt) — iOS `NavigatorKuculmesi`: 8 pt. */
export const KUCULME_ESIGI = 8;
/** iOS `SKUstKayma.tavan`. */
export const UST_KAYMA_TAVANI = 240;
/** iOS `SKAltNavigator.kucukOran`. */
export const KUCUK_ORAN = 0.84;

/** Saf karar: son ofset, yeni ofset, parmak ekranda mı → 0/1/aynı. */
export const kuculmeKarari = (
  onceki: number,
  yeni: number,
  parmakta: boolean,
  suan: number,
): number => {
  if (!parmakta) return suan;
  const fark = yeni - onceki;
  if (fark > KUCULME_ESIGI) return 1;
  if (fark < -KUCULME_ESIGI) return 0;
  if (yeni <= 0) return 0;
  return suan;
};

/** Saf karar: iOS `SKUstKayma.yaz` — 0…tavan. */
export const ustKaymaKirp = (ham: number): number => Math.min(Math.max(0, ham), UST_KAYMA_TAVANI);

// Tek küçülme değeri (kapsül), dünya başına üst ofset (beş çubuk beş değer).
const kucul = makeMutable(0);
const ustOfsetler: Record<SkDunyaAdi, SharedValue<number>> = {
  terminal: makeMutable(0),
  train: makeMutable(0),
  keyboard: makeMutable(0),
  signal: makeMutable(0),
  pro: makeMutable(0),
};
/** Dünya başına son bilinen ham ofset (JS tarafı; kademe kararı okur). */
const sonOfset: Record<SkDunyaAdi, number> = { terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 };

export const SkKaydirma = {
  kucul,
  ustOfset: (d: SkDunyaAdi) => ustOfsetler[d],
  ofset: (d: SkDunyaAdi) => sonOfset[d],
  /** Dünya değişince kapsül tam boy — iOS `dunyaYanEtkileri › sifirla`. */
  sifirla: () => {
    kucul.value = withSpring(0, HAREKET.panel);
  },
  /** Dünya girişinde ve "tepeye" kanalında: o dünyanın çubuğu geri gelir. */
  tepeye: (d: SkDunyaAdi) => {
    ustOfsetler[d].value = withSpring(0, HAREKET.panel);
    sonOfset[d] = 0;
  },
};

/**
 * Bir dünya kökünün DİKEY `ScrollView`ine takılacak olay tutamakları.
 * `onScroll` + `onScrollBeginDrag` + `onScrollEndDrag`; `scrollEventThrottle={16}`.
 */
export const useSkKaydirma = (d: SkDunyaAdi) => {
  const parmakta = useSharedValue(false);
  const onceki = useSharedValue(0);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const dikey = e.nativeEvent.contentSize.height > e.nativeEvent.layoutMeasurement.height + 0.5;
      if (!dikey) return; // yatay kapların yayını yutulur (orkestra 2026-09-26)
      sonOfset[d] = y;
      ustOfsetler[d].value = ustKaymaKirp(y);
      const karar = kuculmeKarari(onceki.value, y, parmakta.value, kucul.value);
      if (karar !== kucul.value) kucul.value = withSpring(karar, HAREKET.panel);
      onceki.value = y;
    },
    [d, onceki, parmakta],
  );
  const onScrollBeginDrag = useCallback(() => {
    parmakta.value = true;
  }, [parmakta]);
  const onScrollEndDrag = useCallback(() => {
    parmakta.value = false;
  }, [parmakta]);

  return useMemo(
    () => ({ onScroll, onScrollBeginDrag, onScrollEndDrag, scrollEventThrottle: 16 }),
    [onScroll, onScrollBeginDrag, onScrollEndDrag],
  );
};
