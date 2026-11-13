/**
 * TRAIN · P04 bölge sunumu (R-4) — iOS `SKBolgeSunum.swift` + `SKTrainBolgeDurumu.metinAnahtari` / `.rol` +
 * `SKKalipBolge.ad` / `tarafMetni` / `tarafRengi` eşi (iOS 8c359da5; dosyalar 730bf32d ile aynı). Saf: React/RN yok.
 *
 * Kurallar iOS'un iki nöbetine çivili (`__tests__/p04.test.tsx`): `sk_train_p04_545_probe.swift` D1–D10 tabloları
 * (olay · ses · fark · vuruş · bant · taslak tarafı · ölçek · odak · kilit · değme mumu) ve `sk_train_bolge_536i`
 * fikstürünün olay cümleleri. Bütün sayılar sunucunun (`gorunurDurum.bolgeler`); burada yalnız rol, söz, eşleme ve
 * gösterim ölçeği (oran = sunucunun ATR sayısı ÷ ders sabiti). Para hesabı yok (KARAR 61).
 */
import type { BolgeGorunurDurum } from '../sozlesme/sunucu';
import { durumRolu as turDurumRolu, type DefterRol } from '../defter/sunum';
import { farkDolar, type SayiDili } from '../../../sayi/sayi';

export type BolgeDurumu = 'wait' | 'eval' | 'held' | 'broken' | 'flat' | 'expired' | 'void';
export type BolgeTarafi = 'S' | 'R';
type HamBolge = BolgeGorunurDurum['bolgeler'][number];
/** Durum ve tarafı tanınmış bölge (iOS `SKTrainBolgeGorunurDurumu.Bolge` — bilinmeyen kod bölgeyi düşürür). */
export type Bolge = Omit<HamBolge, 'st' | 'side'> & { st: BolgeDurumu; side: BolgeTarafi };

export const BOLGE_DURUMLARI: readonly BolgeDurumu[] = ['wait', 'eval', 'held', 'broken', 'flat', 'expired', 'void'];
const durumMu = (s: string): s is BolgeDurumu => (BOLGE_DURUMLARI as readonly string[]).includes(s);

/** Sunucunun bölgeleri, `n` sırasıyla geldiği gibi; tanınmayan durum/taraf atlanır (uydurma yok). */
export const bolgeler = (g: Pick<BolgeGorunurDurum, 'bolgeler'> | null | undefined): Bolge[] =>
  (g?.bolgeler ?? []).flatMap(z => (durumMu(z.st) && (z.side === 'S' || z.side === 'R') ? [{ ...z, st: z.st, side: z.side } as Bolge] : []));

/** iOS `SKTrainBolgeDurumu.aktif` (pilot `isAct`): sunucu hâlâ izliyor mu. */
export const aktifMi = (st: BolgeDurumu): boolean => st === 'wait' || st === 'eval';

/** iOS `metinAnahtari` — kart rozeti ve karne satırı aynı tablodan. */
export const DURUM_ANAHTARI: Readonly<Record<BolgeDurumu, string>> = {
  wait: 'sk.train.durum.bekliyor',
  eval: 'sk.train.p04.durum.eval',
  held: 'sk.train.p03.tuttu',
  broken: 'sk.train.p04.durum.broken',
  flat: 'sk.train.p04.durum.flat',
  expired: 'sk.train.p04.durum.expired',
  void: 'sk.train.p04.durum.void',
};

/** iOS `SKTrainRolSunum.bolgeSonucRolu` (tuttu veri · kırıldı zarar). */
export const bolgeSonucRolu = (tuttu: boolean): DefterRol => (tuttu ? 'veri' : 'zarar');

/**
 * iOS `SKTrainBolgeDurumu.rol`: puanlanan amber · TUTTU/KIRILDI bölge sonucu rolü · VOID turun VOID rozetiyle AYNI rol
 * (`defter/sunum.durumRolu('VOID')`, KARAR 9b) · öteki soluk.
 */
export const durumRolu = (st: BolgeDurumu): DefterRol => {
  switch (st) {
    case 'wait': case 'flat': case 'expired': return 'soluk';
    case 'eval': return 'amber';
    case 'held': return bolgeSonucRolu(true);
    case 'broken': return bolgeSonucRolu(false);
    case 'void': return turDurumRolu('VOID');
  }
};

/** Pilot `zname`: taraf + seferdeki sıra — sunucunun iki alanı yan yana. */
export const ad = (z: Pick<Bolge, 'side' | 'n'>): string => `${z.side}${z.n}`;
export const TARAF_ANAHTARI: Readonly<Record<BolgeTarafi, string>> = { S: 'sk.train.p04.taraf.S', R: 'sk.train.p04.taraf.R' };
/** iOS `tarafRengi`: destek veri · direnç zarar. */
export const tarafRolu = (s: BolgeTarafi): 'veri' | 'zarar' => (s === 'S' ? 'veri' : 'zarar');

// ── Olay (KARAR 143 · pilot `toast(z)` P04-T013:557-563) ──────────────────

export type Olay = 'degdi' | 'tuttu' | 'kirildi' | 'tepkisiz' | 'sinanmadi' | 'void';
export const OLAYLAR: readonly Olay[] = ['degdi', 'tuttu', 'kirildi', 'tepkisiz', 'sinanmadi', 'void'];

export const olay = (st: BolgeDurumu): Olay | null => {
  switch (st) {
    case 'wait': return null;
    case 'eval': return 'degdi';
    case 'held': return 'tuttu';
    case 'broken': return 'kirildi';
    case 'flat': return 'tepkisiz';
    case 'expired': return 'sinanmadi';
    case 'void': return 'void';
  }
};

/** Katalog sesi + haptik (iOS `Ses` · `Haptik` ham değerleri). */
export type Ses = 'tradeOpen' | 'win' | 'loss' | 'dismiss';
export type Haptik = 'medium' | 'successPop' | 'warning' | 'light';
export const ses = (o: Olay): { ses: Ses; haptik: Haptik } => {
  switch (o) {
    case 'degdi': return { ses: 'tradeOpen', haptik: 'medium' };
    case 'tuttu': return { ses: 'win', haptik: 'successPop' };
    case 'kirildi': return { ses: 'loss', haptik: 'warning' };
    case 'tepkisiz': case 'sinanmadi': case 'void': return { ses: 'dismiss', haptik: 'light' };
  }
};

/** Bir okumadaki bölgenin izi — olay farkı yalnız sunucunun bu alanlarına bakar. */
export type Iz = { id: string; turId: string; st: BolgeDurumu; touchT: number | null; resT: number | null; turBitti: boolean };
export type OlayAni = { bolgeId: string; olay: Olay; sesCalar: boolean };

/**
 * Önceki okumaya göre yeni olaylar (KARAR 143 «bir kez»): ilk okuma (`eski === null`) olay yok · önceki okumada olmayan
 * bölge olay değil · durum aynı ve `touchT`/`resT` yeni değilse olay yok · `wait`in olayı yok. Turu bu okumada kapanan
 * bölgenin sesi oynatıcının tur sesine bırakılır (çift yok).
 */
export const yeniOlaylar = (eski: readonly Iz[] | null, yeni: readonly Iz[]): OlayAni[] => {
  if (!eski) return [];
  const once = new Map<string, Iz>();
  for (const z of eski) if (!once.has(z.id)) once.set(z.id, z);
  const cikti: OlayAni[] = [];
  for (const z of yeni) {
    const o = once.get(z.id);
    if (!o) continue;
    const degisti = o.st !== z.st || (o.touchT === null && z.touchT !== null) || (o.resT === null && z.resT !== null);
    const ol = olay(z.st);
    if (!degisti || ol === null) continue;
    cikti.push({ bolgeId: z.id, olay: ol, sesCalar: !(z.turBitti && !o.turBitti) });
  }
  return cikti;
};

/** Okuma başına TEK ses: sesi çalan son olay. */
export const calinacak = (olaylar: readonly OlayAni[]): Olay | null => {
  for (let i = olaylar.length - 1; i >= 0; i--) if (olaylar[i].sesCalar) return olaylar[i].olay;
  return null;
};
/** Tostun olayı: okumanın son olayı (ses çalmasa da görünür). */
export const toastOlayi = (olaylar: readonly OlayAni[]): OlayAni | null => olaylar[olaylar.length - 1] ?? null;

/** Pilot `.toast` 4500 ms · `.zr.vurus` 1,2 s × 2 (P04-T013:30, :565). */
export const TOAST_SURESI = 4.5;
export const VURUS_SURESI = 1.2;
export const VURUS_TEKRARI = 2;

export type VurusKipi = 'ikiVurus' | 'tekGecis';
export const vurusKipi = (hareketAcik: boolean, hareketiAzalt: boolean): VurusKipi => (hareketAcik && !hareketiAzalt ? 'ikiVurus' : 'tekGecis');

/** İki vuruşun amber payı (pilot `vurus 1.2s ease-out 2`): her vuruş (1−p)²; süre bitince `null`. */
export const vurusAmberi = (gecen: number): number | null => {
  if (!Number.isFinite(gecen) || gecen < 0 || gecen >= VURUS_SURESI * VURUS_TEKRARI) return null;
  const p = (gecen % VURUS_SURESI) / VURUS_SURESI;
  return (1 - p) * (1 - p);
};

// ── Bant (pilot `plot` P04-T013:480-500) ───────────────────────────────────

export type BantRolu = 'destek' | 'direnc' | 'soluk' | 'taslak';
export type Bant = { id: string; ust: number; alt: number; rol: BantRolu; dolgu: number; kesik: boolean };

export const DOLGU_IZLENEN = 0.16;
export const DOLGU_BITEN = 0.1;
export const DOLGU_TASLAK = 0.22;
/** Pilot `[4,3]` kesik desen (P04-T013:487). */
export const TASLAK_DESENI: readonly number[] = [4, 3];

/** İzlenen bölge taraf rengiyle .16; sonuçlanmış/void soluk .10 — yalnız sonucu grafik penceresindeyse (`resT >= kl[0].t`). */
export const bantlar = (zs: readonly Bolge[], pencereBasMs: number | null): Bant[] =>
  zs.flatMap(z => {
    const ust = Math.max(z.y0, z.y1);
    const alt = Math.min(z.y0, z.y1);
    if (aktifMi(z.st)) return [{ id: z.id, ust, alt, rol: z.side === 'S' ? 'destek' : 'direnc', dolgu: DOLGU_IZLENEN, kesik: false } as Bant];
    if (pencereBasMs === null || z.resT === null || !(z.resT >= pencereBasMs)) return [];
    return [{ id: z.id, ust, alt, rol: 'soluk', dolgu: DOLGU_BITEN, kesik: false } as Bant];
  });

/** iOS `bantHex`: destek veri · direnç zarar · soluk · taslak amber. */
export const bantRengi = (r: BantRolu): 'veri' | 'zarar' | 'soluk' | 'amber' =>
  r === 'destek' ? 'veri' : r === 'direnc' ? 'zarar' : r === 'soluk' ? 'soluk' : 'amber';

/** Değme noktasının mumu: `touchT` (ms) değdiği mumun açılışına (UTC sn); pencere dışı ya da aralık yoksa `null`. */
export const degmeMumu = (touchTMs: number, aralikSn: number | null, pencereBasMs: number | null): number | null => {
  if (aralikSn === null || !(aralikSn > 0) || pencereBasMs === null || !Number.isFinite(touchTMs) || !(touchTMs >= pencereBasMs)) return null;
  return Math.floor(touchTMs / 1000 / aralikSn) * aralikSn;
};

/** Grafiğin ilk mumunun açılışı (ms) — pencere = mum sayısı × aralık, şimdiden geri (gösterim). */
export const pencereBasMs = (simdiMs: number, aralikSn: number | null, mumSayisi: number): number | null => {
  if (aralikSn === null || !(aralikSn > 0) || !(mumSayisi > 0)) return null;
  return (Math.floor(simdiMs / (aralikSn * 1000)) - (mumSayisi - 1)) * aralikSn * 1000;
};

/**
 * Taslak bandın tarafı — Server `bolgeYargisi` (`bolge.ts:300`) ile AYNI kural, grafik içinde (y aşağı büyür): bant
 * ortası canlı fiyatın altındaysa DESTEK, değilse DİRENÇ. Canlı fiyat yoksa etiket yok.
 */
export const taslakTarafiY = (bas: number, son: number, canliY: number | null): BolgeTarafi | null => {
  if (canliY === null || !Number.isFinite(canliY) || !Number.isFinite(bas) || !Number.isFinite(son)) return null;
  return (bas + son) / 2 > canliY ? 'S' : 'R';
};
/**
 * Aynı kural fiyat ekseninde: RN çeviricisi y → fiyat verir (`TrainGrafikCevirici.fiyat`, tekdüze log ölçek, y aşağı
 * büyür) — ortanın fiyatı canlı fiyattan küçükse ⇔ ortanın y'si canlının y'sinden büyüktür. Eşitlik iki yolda da DİRENÇ.
 */
export const taslakTarafiFiyat = (ortaFiyat: number | null, canliFiyat: number | null): BolgeTarafi | null => {
  if (ortaFiyat === null || canliFiyat === null || !Number.isFinite(ortaFiyat) || !Number.isFinite(canliFiyat)) return null;
  return ortaFiyat < canliFiyat ? 'S' : 'R';
};

// ── Yakınlık ölçeği (FAR · AWAY dersin sabiti; oran sunucunun ATR sayısı) ───

const kirp01 = (x: number): number => Math.min(1, Math.max(0, x));
/**
 * İLK DEĞMEYE UZAKLIK doları (X156, iOS `SKSayi.fark(u.fiyat, referans: z.y0, …)`): fark, bölge kenarının fiyat
 * hanesiyle — `$900,000` (TR, binlik okunuyordu) → `$900,00`. Uzaklık yoksa `—`.
 */
export const uzaklikDolari = (z: { uzaklik: { fiyat: number } | null; y0: number }, dil: SayiDili): string =>
  z.uzaklik ? farkDolar(z.uzaklik.fiyat, z.y0, dil) : '—';

/** Bekleyen bölge: `1 − uzaklik.atr / FAR` (pilot :601). */
export const yakinlik = (uzaklikAtr: number | null | undefined, far: number | null | undefined): number | null =>
  uzaklikAtr == null || far == null || !Number.isFinite(uzaklikAtr) || !(far > 0) ? null : kirp01(1 - uzaklikAtr / far);
/** Puanlanan bölge: `bestAtr / AWAY` (pilot :605). */
export const uzaklasma = (bestAtr: number | null | undefined, away: number | null | undefined): number | null =>
  bestAtr == null || away == null || !Number.isFinite(bestAtr) || !(away > 0) ? null : kirp01(bestAtr / away);

// ── K3 odak (pilot `focusZone` :583-587) ───────────────────────────────────

/** Puanlanan (en son değen) → en son sınanan (tuttu/kırıldı/tepkisiz) → bekleyende ATR uzaklığı en küçük. */
export const odak = (zs: readonly Bolge[]): Bolge | null => {
  const enCok = (xs: Bolge[], k: (z: Bolge) => number): Bolge | null =>
    xs.reduce<Bolge | null>((m, z) => (m === null || k(z) > k(m) ? z : m), null);
  const e = enCok(zs.filter(z => z.st === 'eval'), z => z.touchT ?? 0);
  if (e) return e;
  const d = enCok(zs.filter(z => z.st === 'held' || z.st === 'broken' || z.st === 'flat'), z => z.resT ?? 0);
  if (d) return d;
  return zs.filter(z => z.st === 'wait' && z.uzaklik !== null)
    .reduce<Bolge | null>((m, z) => (m === null || (z.uzaklik?.atr ?? Infinity) < (m.uzaklik?.atr ?? Infinity) ? z : m), null);
};

/** Sınanmış sayılan bölge (Server `sinandiMi`; VOID ve SINANMADI değil). */
export const sinandiMi = (st: BolgeDurumu): boolean => st === 'held' || st === 'broken' || st === 'flat';

// ── OFFLINE çizim kilidi (pilot `gOrtu` :528-531) ───────────────────────────

export const cizimKilitli = (canliVar: boolean, grafikCevrimdisi: boolean): boolean => !canliVar || grafikCevrimdisi;

/** Dokunuş ile sürükleme arasındaki eşik (pt) — dokunuş yüzeyinin payı, fiyat değil (iOS `dokunusPayi`). */
export const DOKUNUS_PAYI = 6;
export const dokunusMu = (bas: number, son: number): boolean => Math.abs(son - bas) < DOKUNUS_PAYI;

// ── K4 karne satırı (`sonuc.bolgeler[]`, Server `bolgeTurKarnesi`) ───────────

export type KarneSatiri = { ad: string; side: BolgeTarafi; st: BolgeDurumu; turns: number; wAtr: number | null; dAtr: number | null };
const sayiMi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** Şekli tutmayan satır atlanır; boy/ara yoksa `null` («—»). */
export const karneSatiri = (h: unknown): KarneSatiri | null => {
  if (!h || typeof h !== 'object' || Array.isArray(h)) return null;
  const o = h as Record<string, unknown>;
  if (typeof o.ad !== 'string' || (o.side !== 'S' && o.side !== 'R') || typeof o.st !== 'string' || !durumMu(o.st) || !sayiMi(o.turns)) return null;
  return { ad: o.ad, side: o.side, st: o.st, turns: Math.trunc(o.turns), wAtr: sayiMi(o.wAtr) ? o.wAtr : null, dAtr: sayiMi(o.dAtr) ? o.dAtr : null };
};
