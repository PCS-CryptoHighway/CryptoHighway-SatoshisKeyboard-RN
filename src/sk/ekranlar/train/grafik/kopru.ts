/**
 * TRAIN GRAFİĞİ KÖPRÜSÜ (R-B · Blok 573) — RN ↔ `sayfa.ts` WebView sözleşmesi. Saf: React/RN yok.
 *
 * RN → sayfa: `komut(ad, ...argumanlar)` tek `injectJavaScript` metni üretir (JSON, kaçışlı). Sayfa → RN:
 * `mesajCoz(data)` gelen dizeyi denetler; şekli tutmayan mesaj `null` (yok sayılır, uydurulmaz).
 *
 * Katman tipleri iOS'un adlarıyla (`SKTrainBandi` · `SKTrainNoktasi` · `SKTrainDikeyi` · `SKTrainIsareti` ·
 * `SKFiyatCizgisi`); renk çağıranın ROLÜNDEN (rdl()), ham değer değil.
 */
import type { FiyatCizgisi } from '../../../terminal/grafik/cizgiler';
import { logFiyat } from './sunum';

/** iOS `SKFiyatCizgisi` (+ `eksenEtiketi`, varsayılan açık). */
export type TrainCizgisi = FiyatCizgisi & { eksenEtiketi?: boolean };

/**
 * iOS `SKTrainBandi`: iki fiyat arasında dolgu (b1). Web `Band` (main 0bd49ee `chart/layers.ts`), alan alan:
 * ust↔top · alt↔bottom · renk↔color · dolguOpakligi↔opacity · etiket↔label · sonMumSayisi↔lastCandles · baslangicSn↔startSec.
 */
export type TrainBandi = {
  id: string;
  ust: number;
  alt: number;
  renk: string;
  /** Pilot: aralık .09, sonuçlanmış bölge .10. */
  dolguOpakligi: number;
  /** Bant tümüyle ekran dışındaysa kenarda «ad ↑/↓»; yoksa etiket yok. */
  etiket?: string | null;
  /** Dolgu yalnız SON n mumun üstünde (oluşan dahil); yoksa tam genişlik. */
  sonMumSayisi?: number | null;
  /** Dolgu bu BAR zamanından (UTC sn, mum açılışı) — sunucunun barı; `sonMumSayisi` ile birlikte verilmez. */
  baslangicSn?: number | null;
};

/** iOS `SKTrainNoktasi`: değme noktası (b3), zaman bir mumun açılışı (UTC sn). Web `Point`: zamanSn↔timeSec · fiyat↔price · renk↔color. */
export type TrainNoktasi = {
  id: string;
  zamanSn: number;
  fiyat: number;
  renk: string;
};

/**
 * iOS `SKTrainDikeyi`: zaman çizgisi (+ karar noktası) (b6). Web `Vertical`: zamanSn↔timeSec · renk↔color ·
 * noktaFiyati↔pointPrice; `aralikSn` iOS'taki gibi çağıranda (web grafiğin aralığından okur).
 */
export type TrainDikeyi = {
  id: string;
  zamanSn: number;
  aralikSn: number;
  renk: string;
  noktaFiyati?: number | null;
};

/** iOS `SKTrainIsareti`: olay mumunun fitil ucunda ▲/▼ (b4). Web `Marker`: zamanSn↔timeSec · yukari↔up · renk↔color. */
export type TrainIsareti = {
  id: string;
  zamanSn: number;
  yukari: boolean;
  renk: string;
};

/** Web `LayerData`: bantlar↔bands · noktalar↔points · dikeyler↔verticals · isaretler↔markers. */
export type Katmanlar = {
  bantlar: TrainBandi[];
  noktalar: TrainNoktasi[];
  dikeyler: TrainDikeyi[];
  isaretler: TrainIsareti[];
};

/** Sayfanın mumu (sn) — `sunum.Mum`un köprüdeki biçimi. */
export type SayfaMumu = {
  acilis: number;
  open: number;
  high: number;
  low: number;
  close: number;
  hacim: number;
};

export type SayfaRengi = {
  yukselen: string;
  dusen: string;
  hacimYuksek: string;
  hacimDusuk: string;
  ortalama: string;
};

export type SayfaAyari = {
  yazi: string;
  izgara: string;
  yaziTipi: string | undefined;
  yaziBoyu: number;
  yerel: 'en-US' | 'tr-TR';
  seri: 'mum' | 'cizgi';
  hacim: { ortalama: number | null; baslik: string } | null;
  hacimOlcegi: { ust: number; alt: number };
  anaOlcek: { ust: number; alt: number };
  renk: SayfaRengi;
  rozet: {
    aile: string | undefined;
    boyu: number | undefined;
    agirlik: string | undefined;
  };
  zamanPayi: number;
  etiketSol: number;
  etiketUst: number;
  isaretPayi: number;
  cizgiEtiketi: number;
  noktaCapi: number;
  dikeyKalinlik: number;
  dikeyKesik: string;
  olcum: boolean;
};

export type KomutAdi =
  | 'kur'
  | 'veri'
  | 'guncelle'
  | 'renk'
  | 'cizgiler'
  | 'katman'
  | 'fiyat'
  | 'ping';

/** `window.skTrain.<ad>(…)` — argümanlar JSON; `</` kaçışı (HTML içine gömülse bile betik kapanmaz). */
export const komut = (ad: KomutAdi, ...argumanlar: unknown[]): string =>
  `window.skTrain&&window.skTrain.${ad}(${argumanlar
    .map(a => JSON.stringify(a ?? null).replace(/<\//g, '<\\/'))
    .join(',')}); true;`;

// ── Sayfa → RN ─────────────────────────────────────────────────────────────

export type SayfaMesaji =
  | { type: 'hazir'; surum: string }
  | {
      type: 'olcek';
      pUst: number | null;
      pAlt: number | null;
      alan: number;
      w: number;
      h: number;
    }
  | { type: 'fiyat'; id: number; fiyat: number | null }
  | { type: 'pong'; n: number }
  | { type: 'olcum'; ms: number; katman: number }
  | { type: 'hata' };

const sayi = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const sayiYaDaYok = (v: unknown): v is number | null => v === null || sayi(v);

export const mesajCoz = (veri: string): SayfaMesaji | null => {
  let m: Record<string, unknown>;
  try {
    m = JSON.parse(veri);
  } catch {
    return null;
  }
  if (!m || typeof m !== 'object') return null;
  switch (m.type) {
    case 'hazir':
      return typeof m.surum === 'string'
        ? { type: 'hazir', surum: m.surum }
        : null;
    case 'olcek':
      return sayiYaDaYok(m.pUst) &&
        sayiYaDaYok(m.pAlt) &&
        sayi(m.alan) &&
        sayi(m.w) &&
        sayi(m.h)
        ? {
            type: 'olcek',
            pUst: m.pUst,
            pAlt: m.pAlt,
            alan: m.alan,
            w: m.w,
            h: m.h,
          }
        : null;
    case 'fiyat':
      return sayi(m.id) && sayiYaDaYok(m.fiyat)
        ? { type: 'fiyat', id: m.id, fiyat: m.fiyat }
        : null;
    case 'pong':
      return sayi(m.n) ? { type: 'pong', n: m.n } : null;
    case 'olcum':
      return sayi(m.ms) && sayi(m.katman)
        ? { type: 'olcum', ms: m.ms, katman: m.katman }
        : null;
    case 'hata':
      return { type: 'hata' };
    default:
      return null;
  }
};

// ── Fiyat ↔ y çevirici (iOS `SKGrafikCevirici`, P04 sürükle-çiz) ─────────────

export type Olcek = { pUst: number; pAlt: number; alan: number };

/**
 * Dokunuşun y'si → fiyat. `fiyat(y)` KÖPRÜSÜZ: sayfanın her yerleşimde bildirdiği ölçeğin iki ucundan, log eksenin
 * doğrusallığıyla (`sunum.logFiyat`; iOS `yler`in K1 toplu ölçümünün tersi) — jest 60 Hz, köprü turu yok.
 * `fiyatSor(y)` motorun KENDİ `coordinateToPrice`ı (bir köprü turu) — bırakışta kesin değer için.
 * Seri yoksa ya da y fiyat alanının dışındaysa `null`: çağıran istek atmaz.
 */
export class TrainGrafikCevirici {
  private olcek: Olcek | null = null;
  private sira = 0;
  private bekleyen = new Map<number, (f: number | null) => void>();
  private yolla: ((js: string) => void) | null = null;

  /** Bileşen bağlar (sayfa hazır) / çözer (sayfa gitti). */
  bagla(yolla: ((js: string) => void) | null): void {
    this.yolla = yolla;
    if (!yolla) {
      this.olcek = null;
      this.bekleyen.forEach(c => c(null));
      this.bekleyen.clear();
    }
  }

  olcekYaz(o: Olcek | null): void {
    this.olcek = o;
  }

  get alan(): number | null {
    return this.olcek?.alan ?? null;
  }

  fiyat(y: number): number | null {
    const o = this.olcek;
    if (!o || !(y >= 0) || !(y <= o.alan)) return null;
    return logFiyat(y, o.pAlt, o.alan, o.pUst, 0);
  }

  fiyatSor(y: number): Promise<number | null> {
    const o = this.olcek;
    if (!this.yolla || !o || !(y >= 0) || !(y <= o.alan))
      return Promise.resolve(null);
    const id = ++this.sira;
    return new Promise(coz => {
      this.bekleyen.set(id, coz);
      this.yolla?.(komut('fiyat', id, y));
    });
  }

  cevap(id: number, fiyat: number | null): void {
    const c = this.bekleyen.get(id);
    if (!c) return;
    this.bekleyen.delete(id);
    c(fiyat !== null && fiyat > 0 ? fiyat : null);
  }
}
