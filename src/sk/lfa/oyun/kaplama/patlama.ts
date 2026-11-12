/**
 * «+N» patlamaları — saf katman (X114-D4-6, Blok 568; iOS `LFADamageBurst.swift` `DamageBurstEmitter` +
 * `PnLCelebrationOverlay.swift` `RealizeMagnitude` / `RealizePayload` / `RealizeSpec.fromPayload` +
 * `TierAnnouncerWatcher.swift` + `TraumaShake.swift`).
 *
 * · YAYICI — her kombo artışı (`rawCombo` deltası) merkez pop'a gider; 0,28 sn penceresinde
 *   LEADING + TRAILING birleştirme: ilk vuruş anında, pencere içindeki deltalar toplanır ve tek kuyruk
 *   pop olur (iOS build 209/211 kullanıcı kararı: birleştirme deneyimin parçası). Kademe bannerı
 *   1,5 sn bastırır; bastırma içinde biriken delta DÜŞER (sayı zaten komboda).
 * · BÜYÜKLÜK — miktardan: < 100 subtle · < 10K medium · < 1M strong · ≥ 1M massive; punto / tepe
 *   ölçek / flaş tepesi / parıltı yarıçapı iOS tablosu.
 * · YÜK → SPEC — aksan verilmemişse kayıpta kırmızı, kazançta kuşanılan aksan ∨ marka camgöbeği;
 *   massive kazançta kuşanılmışsa bitirici süpürme + unvan damgası (iOS `fromPayload`).
 * · KADEME İLANI — yalnız YUKARI geçiş, ≥ COMBO (10), sonuç ekranı kapalıyken; MASSIVE+ (1K) merkez
 *   banner (`strong`; PRIMAL+ `massive`), haptik merdiveni; ilk gözlem sessiz tohum.
 * · SARSINTI — iOS `TraumaShakeEffect`: yol = şiddet × 24 × intensity; faz 0→1 `arrive` (0,45 sn);
 *   x = yol·(1−p)²·sin(6πp) · y = 0,55·yol·(1−p)²·sin(p·π·3·2,37 + 0,6). Örnekler `Animated.interpolate`
 *   için eşit aralıklı alınır (yerel sürücü; her karede JS yok).
 * RN'siz, test edilir. Ses yok (RN ses motoru yok); haptik adları RN `HisTuru` (iOS `.successPop` = `success`).
 */
import { kisaSayiMetni, type SayiDili } from '../../../sayi/sayi';
import { HAT_UNVANI, type KimlikHatti } from '../../../ekranlar/salon/kimlik';
import { HAREKET_IOS } from '../../../tema/tokens';
import type { HisTuru } from '../../../fx/fx';

// ── Büyüklük merdiveni (iOS `RealizeMagnitude`) ─────────────────────────────────────────────

export type Buyukluk = 'subtle' | 'medium' | 'strong' | 'massive';
export type Ton = 'kazanc' | 'kayip';

export const BUYUKLUK: Record<Buyukluk, { punto: number; tepeOlcek: number; flasTepe: number; parilti: number }> = {
  subtle: { punto: 28, tepeOlcek: 1.1, flasTepe: 0.08, parilti: 4 },
  medium: { punto: 34, tepeOlcek: 1.3, flasTepe: 0.15, parilti: 8 },
  strong: { punto: 40, tepeOlcek: 1.5, flasTepe: 0.22, parilti: 14 },
  massive: { punto: 46, tepeOlcek: 1.8, flasTepe: 0.35, parilti: 22 },
};

/** iOS `RealizeMagnitude.forAmount`. */
export const buyukluk = (miktar: number): Buyukluk => {
  const a = Math.abs(miktar);
  return a < 100 ? 'subtle' : a < 10_000 ? 'medium' : a < 1_000_000 ? 'strong' : 'massive';
};

/** iOS `RealizePayload.duration` nil → `fromPayload` 1,4 sn. */
export const VARSAYILAN_SURE_SN = 1.4;

/** iOS `RealizePayload` — çağıranın attığı sade yük. */
export type PatlamaYuku = {
  heroText: string;
  subtitle?: string;
  header?: string;
  /** Verilirse büyüklük buradan türetilir. */
  amount?: number;
  buyukluk?: Buyukluk;
  ton?: Ton;
  /** `#RRGGBB`; verilmezse kayıpta kırmızı, kazançta kuşanılan aksan ∨ camgöbeği. */
  aksan?: string;
  sureSn?: number;
};

/** iOS `RealizeSpec` — çözülmüş tam yapılandırma (tek gerçek kaynak). */
export type PatlamaSpec = {
  id: number;
  heroText: string;
  subtitle: string | null;
  header: string | null;
  buyukluk: Buyukluk;
  ton: Ton;
  aksan: string;
  sureSn: number;
  /** iOS `showFinisher`: massive kazanç + kuşanılmış hat. */
  bitirici: boolean;
  /** iOS `titleStamp`: aynı koşulda kuşanılan hattın unvanı. */
  unvan: string | null;
};

export type Renkler = { kirmizi: string; camgobegi: string };

let specSayaci = 0;
/** iOS `RealizeSpec.fromPayload`. `hat` kuşanılan kimlik hattı (yoksa null), `aksan` onun rengi. */
export const yukuCoz = (y: PatlamaYuku, hat: KimlikHatti | null, kusanilanAksan: string | null, r: Renkler): PatlamaSpec => {
  const ton = y.ton ?? 'kazanc';
  const b = y.buyukluk ?? (y.amount != null ? buyukluk(y.amount) : 'medium');
  const massiveKazanc = ton === 'kazanc' && b === 'massive';
  return {
    id: ++specSayaci,
    heroText: y.heroText,
    subtitle: y.subtitle ?? null,
    header: y.header ?? null,
    buyukluk: b,
    ton,
    aksan: y.aksan ?? (ton === 'kayip' ? r.kirmizi : kusanilanAksan ?? r.camgobegi),
    sureSn: y.sureSn ?? VARSAYILAN_SURE_SN,
    bitirici: massiveKazanc && hat !== null,
    unvan: massiveKazanc && hat !== null ? HAT_UNVANI[hat] : null,
  };
};

// ── Kazanç / kayıp zamanlaması (iOS `gainAnimation` / `lossAnimation`) ───────────────────────

export const KAZANC = {
  /** iOS `.spring(response: 0.3, dampingFraction: 0.6)` — tepe ölçeğe. */
  girisYayi: { response: 0.3, dampingFraction: 0.6 },
  /** 0,15 sn sonra `tapOut` yayıyla 1'e. */
  oturmaGecikmeSn: 0.15,
  /** Flaş: `tapIn` ↑, 0,08 gecikme + `settle` ↓. */
  flasYukselisSn: HAREKET_IOS.sure.tapIn,
  flasGecikmeSn: 0.08,
  flasDususSn: HAREKET_IOS.sure.settle,
  /** Sönüş `max(0,8, süre − 0,6)` sonra 0,4 sn easeIn, y −30. */
  sonusTabanSn: 0.8,
  sonusPayiSn: 0.6,
  sonusSn: 0.4,
  sonusKaydirma: -30,
  /** Bitirici süpürme −1 → 1, 0,7 sn; 0,75'te sıfırlanır. */
  bitiriciSn: 0.7,
  bitiriciSifirSn: 0.75,
} as const;

export const KAYIP = {
  flasTepe: 0.35,
  dramatikFlasTepe: 0.55,
  flasDususSn: HAREKET_IOS.sure.arrive,
  genlik: 6,
  dramatikGenlik: 12,
  /** 7 adım × 0,04 sn: +a −a +0,66a −0,66a +0,33a −0,33a 0. */
  adimSn: 0.04,
  sonusTabanSn: 0.7,
  dramatikSonusTabanSn: 1.3,
  sonusSn: 0.3,
} as const;

/** iOS `lossAnimation` sarsıntı dizisi. */
export const kayipSarsintisi = (dramatik: boolean): number[] => {
  const a = dramatik ? KAYIP.dramatikGenlik : KAYIP.genlik;
  return [a, -a, a * 0.66, -a * 0.66, a * 0.33, -a * 0.33, 0];
};

/** iOS `gainAnimation` sönüş gecikmesi: `max(0.8, duration − 0.6)`. */
export const kazancSonusGecikmesi = (sureSn: number): number => Math.max(KAZANC.sonusTabanSn, sureSn - KAZANC.sonusPayiSn);
/** iOS `lossAnimation`: `max(dramatik ? 1.3 : 0.7, duration − 0.6)`. */
export const kayipSonusGecikmesi = (sureSn: number, dramatik: boolean): number =>
  Math.max(dramatik ? KAYIP.dramatikSonusTabanSn : KAYIP.sonusTabanSn, sureSn - KAZANC.sonusPayiSn);

// ── Yayıcı (iOS `DamageBurstEmitter`) ───────────────────────────────────────────────────────

export const PENCERE_SN = 0.28;

type Saat = () => number;
type Zamanlayici = (f: () => void, ms: number) => unknown;

/**
 * Deltalar toplanır, 0,28 sn'de en çok bir pop: ilk anında (leading), pencere içindekiler tek kuyruk
 * pop (trailing). `bastir(sn)` içinde ateşlenen pop ve birikmiş delta düşer.
 */
export class VurusYayicisi {
  private bekleyen = 0;
  private sonAtis = -Infinity;
  private kuyrukJetonu = 0;
  private bastirmaBitis = -Infinity;
  dinleyici: ((toplam: number) => void) | null = null;

  constructor(
    private readonly saat: Saat = () => Date.now(),
    private readonly zamanla: Zamanlayici = (f, ms) => setTimeout(f, ms),
  ) {}

  yay(miktar: number): void {
    if (miktar <= 0) return;
    this.bekleyen += miktar;
    const gecenSn = (this.saat() - this.sonAtis) / 1000;
    if (gecenSn >= PENCERE_SN) {
      this.ates();
      return;
    }
    const jeton = ++this.kuyrukJetonu;
    this.zamanla(() => {
      if (jeton !== this.kuyrukJetonu) return; // yeni delta devraldı
      if (this.bekleyen > 0) this.ates();
    }, (PENCERE_SN - gecenSn) * 1000);
  }

  /** iOS `suppressUntil` — banner penceresi. */
  bastir(sn: number): void {
    this.bastirmaBitis = this.saat() + sn * 1000;
  }

  private ates(): void {
    if (this.saat() < this.bastirmaBitis) {
      this.bekleyen = 0;
      return;
    }
    const toplam = this.bekleyen;
    this.bekleyen = 0;
    this.sonAtis = this.saat();
    if (toplam > 0) this.dinleyici?.(toplam);
  }

  /** Test için. */
  __sifirla(): void {
    this.bekleyen = 0;
    this.sonAtis = -Infinity;
    this.kuyrukJetonu = 0;
    this.bastirmaBitis = -Infinity;
  }
}

/** iOS `formatBurst`: `"+" + formatToShortNumber(total)` (floor, K/M/B; `$` yok). */
export const patlamaMetni = (toplam: number, dil: SayiDili): string => `+${kisaSayiMetni(toplam, dil)}`;

// ── Kademe ilanı (iOS `TierAnnouncerWatcher`) ───────────────────────────────────────────────

/** `ComboTier` rawValue: 2 combo · 4 massive · 6 primal. */
export const BASAMAK = { combo: 2, massive: 4, legendary: 5, primal: 6 } as const;
/** Banner'ı tap-pop'lardan korur (iOS 1,5 sn). */
export const BANNER_BASTIRMA_SN = 1.5;

export type KademeIlani = { his: HisTuru; banner: Buyukluk | null };

/**
 * Yukarı geçiş + eşik (≥ COMBO) + sonuç kapalı → ilan; yoksa null. Haptik: massive `success`
 * (iOS `.successPop`), legendary+ `heavy`, combo/high `medium`. MASSIVE+ banner `strong`, PRIMAL+ `massive`.
 */
export const kademeIlani = (eski: number, yeni: number, sonucAcik: boolean): KademeIlani | null => {
  if (yeni <= eski || yeni < BASAMAK.combo || sonucAcik) return null;
  const his: HisTuru = yeni === BASAMAK.massive ? 'success' : yeni >= BASAMAK.legendary ? 'heavy' : 'medium';
  const banner: Buyukluk | null = yeni >= BASAMAK.massive ? (yeni >= BASAMAK.primal ? 'massive' : 'strong') : null;
  return { his, banner };
};

// ── Sarsıntı (iOS `TraumaShakeEffect` + `TraumaScale`) ──────────────────────────────────────

export const TRAVMA = { massiveGain: 0.6, mugetsuPeak: 0.7, varsayilan: 0.4 } as const;
export const SARSINTI = { yolPt: 24, salinim: 3, sureSn: HAREKET_IOS.sure.arrive, enAz: 0.1, enCok: 1, ornek: 48 } as const;

/** iOS `travel = mag × 24 × intensity` (şiddet 0,1…1'e kırpılır). */
export const sarsintiYolu = (siddet: number, intensity: number): number =>
  Math.min(SARSINTI.enCok, Math.max(SARSINTI.enAz, siddet)) * SARSINTI.yolPt * intensity;

/** Birim dalga (yol 1): iOS `effectValue`. */
export const sarsintiDalgasi = (p: number): { x: number; y: number } => {
  const sonum = (1 - p) * (1 - p);
  return {
    x: sonum * Math.sin(p * Math.PI * SARSINTI.salinim * 2),
    y: 0.55 * sonum * Math.sin(p * Math.PI * SARSINTI.salinim * 2.37 + 0.6),
  };
};

/** `Animated.interpolate` için eşit aralıklı örnekler (faz 0…1). */
export const sarsintiOrnekleri = (n: number = SARSINTI.ornek): { faz: number[]; x: number[]; y: number[] } => {
  const faz: number[] = [];
  const x: number[] = [];
  const y: number[] = [];
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    const d = sarsintiDalgasi(p);
    faz.push(p);
    x.push(d.x);
    y.push(d.y);
  }
  return { faz, x, y };
};

// ── Düşen vuruş beyanı (iOS `LFAPlayView` 20.40) ────────────────────────────────────────────

/** iOS: `.subtle`, `.loss`, `rdlSolukAcik`, sessiz — kutlama değil beyan. */
export const DUSEN_VURUS = { buyukluk: 'subtle', ton: 'kayip' } as const satisfies Pick<PatlamaYuku, 'buyukluk' | 'ton'>;

// ── Host sözleşmesi (iOS `RealizePopHost`) ──────────────────────────────────────────────────

/** Sonuç ekranı kapanınca bekleyen pop bu kadar sonra gösterilir. */
export const BEKLEYEN_GECIKME_SN = 0.3;
