/**
 * Klavyenin KARE HESABI (A-8) — iOS `SKKlavyeSanati`nın "durum → çizilen
 * değerler" bölümü birebir (`ilerleme` · `kasaKenar` · `parlama` · `koz` ·
 * `nabiz` · `tuslar`). Çizim yok; her fonksiyon `'worklet'`: aynı sayı UI
 * iş parçacığında (Reanimated) ve jest'te hesaplanır.
 *
 * Zaman birimi ms, tek saat (`performance.now()` tabanı). `-1` = "an yok".
 *
 * ═══ UYANMA DALGASI (keyboard.css `.kb.awake`) ═══
 * Dalga yalnız Standard ve Paragon'u boyar; tuşun kapak kenarı, çanağı ve
 * harfi 420 ms `ease` ile uyanık renge döner (KARAR h.54: Focus görünümü);
 * gecikme basılan tuştan uzaklık (55 ms/birim). Uyanma anı yoksa doğrudan uyanık.
 * ═══ BIRAKIŞ (`.key.flash`) ═══
 * Flaş 110 ms; sonra tuş 3 birimden `90ms ease-out` ile kalkar, renk tuşun
 * dalga gecikmesi kadar bekleyip `420ms ease` ile dinlenme rengine söner.
 */
import { ara, css, ease, easeOut, rgb, sonum } from './renk';
import { PARLAMA_SURESI_MS } from './duzen';
import { FLAS, ISI, SURE, UYANIK_KARAR, type Gorunum } from './malzeme';

export function kenet(x: number): number {
  'worklet';
  return Math.min(1, Math.max(0, x));
}

/** Uyanma ilerlemesi (0…1, `ease`); uyanma anı yoksa (`-1`) anında. */
export function ilerleme(an: number, uyanik: boolean, uyanmaAni: number, gecikmeMs: number, sureMs: number): number {
  'worklet';
  if (!uyanik) return 0;
  if (uyanmaAni < 0) return 1;
  return ease(kenet((an - uyanmaAni - gecikmeMs) / sureMs));
}

export type TusRengi = { dy: number; kapak: string; kenar: string; canak: string; harf: string };

/** Bir tuşun o anki çizim değerleri. `uyanirMi` = kademe Standard/Paragon. */
export function tusRengi(
  bak: Gorunum,
  uyanirMi: boolean,
  uyanik: boolean,
  uyanmaAni: number,
  an: number,
  gecikmeMs: number,
  flasAni: number,
): TusRengi {
  'worklet';
  const p = uyanirMi ? ilerleme(an, uyanik, uyanmaAni, gecikmeMs, SURE.kapakGecisMs) : 0;
  let dy = 0;
  let pay = 0;
  if (flasAni >= 0) {
    const e = an - flasAni - PARLAMA_SURESI_MS;
    const kalkis = easeOut(e / SURE.tusKalkisMs);
    dy = SURE.basisCokmesi * (e < 0 ? 1 : 1 - kalkis);
    pay = e < 0 ? 1 : 1 - ease((e - gecikmeMs) / SURE.kapakGecisMs);
  }
  const uy = UYANIK_KARAR;
  return {
    dy,
    kapak: css(sonum(FLAS.kapak, rgb(bak.kapak), pay)),
    kenar: css(sonum(FLAS.kapakKenar, ara(bak.kapakKenar, uy.kapakKenar, p), pay)),
    canak: css(sonum(FLAS.canak, ara(bak.canak, uy.canak, p), pay)),
    harf: css(sonum(FLAS.harf, ara(bak.harf, uy.harf, p), pay)),
  };
}

/** `.case` stroke: yalnız uyanık Paragon değişir (600 ms). */
export function kasaKenari(bak: Gorunum, paragon: boolean, uyanik: boolean, uyanmaAni: number, an: number): string {
  'worklet';
  if (!paragon) return css(rgb(bak.kasaKenar));
  return css(ara(bak.kasaKenar, UYANIK_KARAR.paragonKasaKenar, ilerleme(an, uyanik, uyanmaAni, 0, SURE.kasaGecisMs)));
}

/** Isının o anki değeri: `eski → yeni`, `isiAni`ndan itibaren 500 ms `ease`. */
export function isiSimdi(eski: number, yeni: number, isiAni: number, an: number): number {
  'worklet';
  const p = ease(kenet((an - isiAni) / SURE.parlamaGecisMs));
  return eski + (yeni - eski) * p;
}

/** `.glowlayer` opaklığı: `glow-base + heat-pos·0,45 − heat-neg·0,25`. */
export function parlamaOpakligi(bak: Gorunum, uyanirMi: boolean, paragon: boolean, uyanik: boolean, uyanmaAni: number, an: number, isi: number): number {
  'worklet';
  let taban = bak.parlamaTabani;
  if (uyanirMi) {
    const hedef = paragon ? UYANIK_KARAR.paragonParlama : UYANIK_KARAR.standardParlama;
    taban += (hedef - taban) * ilerleme(an, uyanik, uyanmaAni, 0, SURE.parlamaGecisMs);
  }
  return kenet(taban + Math.max(0, isi) * ISI.parlamaArtisi - Math.max(0, -isi) * ISI.parlamaAzalisi);
}

/** `.emberlayer`: `max(0, heat-pos − 0,5) · 1,3`. */
export function kozOpakligi(isi: number): number {
  'worklet';
  return kenet(Math.max(0, isi - ISI.kozEsigi) * ISI.kozCarpani);
}

/** `kb-flash` 0,9 → 0 (`ease-out`, 900 ms). */
export function nabizOpakligi(nabizAni: number, an: number): number {
  'worklet';
  if (nabizAni < 0) return 0;
  const e = (an - nabizAni) / SURE.flasKatmaniMs;
  if (e < 0 || e >= 1) return 0;
  return FLAS.katmanOpaklik * (1 - easeOut(e));
}

/** Bir basışın ne kadar canlı kare istediği (ms) — iOS `bas()`taki `bitisMs`. */
export const flasSuresi = (gecikmeMs: number): number =>
  PARLAMA_SURESI_MS + Math.max(SURE.tusKalkisMs, gecikmeMs + SURE.kapakGecisMs);

/** Uyanma dalgasının canlı süresi (ms) — iOS `dalgayiKur`. */
export const dalgaSuresi = (gecikmeler: number[]): number =>
  Math.max(Math.max(0, ...gecikmeler) + SURE.kapakGecisMs, SURE.kasaGecisMs, SURE.parlamaGecisMs);
