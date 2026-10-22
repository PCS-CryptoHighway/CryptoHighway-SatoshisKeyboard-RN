/**
 * SUNUCU DENEMESİNİN SAF TÜRETİMİ (Blok 268 · T4; iOS ikizi Blok 267 `SKDenemeGorunumu`).
 *
 * Kaynak `GET /sk/path › trial` (Server `deneme.service.ts` `DenemeDurumu`): ilk 30 dk sunucunun
 * saatinde, 10. ve 20. dk açılımları sunucunun okumasında doğar, 30. dk EMBER, günde bir 5 dk replay.
 * Burada HİÇBİR ŞEY SAYILMAZ: faz sunucunun anlarından oyun saatiyle türetilir. Kural web
 * `w-trial-221` `store/sunucu/deneme.ts` ile birebir (`trialView` · `noteServerTrial` · `chipTrial`);
 * iki mobil istemci aynı vektörü (`__vektor__/gecis.json`, iOS 267 ile bayt bayt) koşar.
 *
 * Oyun saati: cihaz saati güvenilmez; `serverNow` okunduğu andaki fark ileri sarılır
 * (`ekranlar/magaza/kurallar.ts` `kalanSaniye` kalıbı) — `oyunSaati(cihaz, fark)`.
 */
import type { DenemeDurumu, DenemeKlavyesi } from '../../services/skIlerleme/skIlerleme.service';
import { BANTLAR } from '../terminal/bicim';

/** Web sk-core `trial.endWarnMs` (30 000) — son 30 sn çip "TRIAL ENDS". */
export const BITIYOR_MS = 30_000;

export type DenemeFaz = 'yok' | 'canli' | 'bitiyor' | 'bitti' | 'replay';
/** Web `TrialPhase` adları (ortak vektör bunları yazar). */
export const FAZ_WEB: Record<DenemeFaz, string> = {
  yok: 'none',
  canli: 'live',
  bitiyor: 'ending',
  bitti: 'ended',
  replay: 'replay',
};

export type DenemeGorunumu = {
  faz: DenemeFaz;
  /** İlk 30 dk'nın sonu ya da replay klavyesininki; hiçbir şey koşmuyorsa null. */
  bitisMs: number | null;
  kalanMs: number;
  /** Elde kalan en yeni deneme klavyesi (sunucunun seri sırası, son eleman) — çipin kademesi. */
  klavye: DenemeKlavyesi | null;
  /** Sunucu cevabının değişeceği bir sonraki an (açılım, bitiş): `/sk/path` o an bir kez okunur. */
  sonrakiMs: number | null;
};

const an = (iso: string | null): number => (iso == null ? NaN : Date.parse(iso));
const eldekiler = (t: DenemeDurumu, simdi: number) => t.keyboards.filter(k => an(k.trialEndsAt) > simdi);

/** `serverNow` − okunduğu andaki cihaz saati; çözülemezse null (cihaz saati kullanılır). */
export const sunucuFarki = (serverNow: string, okunduguAnMs: number): number | null => {
  const s = Date.parse(serverNow);
  return Number.isFinite(s) ? s - okunduguAnMs : null;
};

export const oyunSaati = (cihazMs: number, sunucuFarkiMs: number | null): number => cihazMs + (sunucuFarkiMs ?? 0);

export const denemeGorunumu = (trial: DenemeDurumu | null, simdi: number): DenemeGorunumu => {
  if (!trial) return { faz: 'yok', bitisMs: null, kalanMs: 0, klavye: null, sonrakiMs: null };
  const elde = eldekiler(trial, simdi);
  const klavye = elde[elde.length - 1] ?? null;
  if (!trial.ended) {
    const bitisMs = an(trial.endsAt);
    const kalanMs = Math.max(0, bitisMs - simdi);
    const sonraki = trial.next ? an(trial.startedAt) + trial.next.atMs : Number.POSITIVE_INFINITY;
    const sonrakiMs = Math.min(sonraki, bitisMs);
    if (kalanMs <= 0) return { faz: 'bitti', bitisMs, kalanMs: 0, klavye: null, sonrakiMs };
    return { faz: kalanMs <= BITIYOR_MS ? 'bitiyor' : 'canli', bitisMs, kalanMs, klavye, sonrakiMs };
  }
  if (klavye) {
    const bitisMs = an(klavye.trialEndsAt);
    return { faz: 'replay', bitisMs, kalanMs: Math.max(0, bitisMs - simdi), klavye, sonrakiMs: bitisMs };
  }
  return { faz: 'bitti', bitisMs: null, kalanMs: 0, klavye: null, sonrakiMs: null };
};

// ── iki cevap arasında ne değişti: törenlerin işareti (T6 okur) ─────────────────────────────

export type DenemeAcilimi = { tier: string; plus: number; keyboardId: string | null; replay: boolean };
export type DenemeBitisi = { tiers: string[]; replay: boolean };
export type Gorulen = { acilanlar: string[]; klavyeler: Array<[string, string]>; bitti: boolean };
export type Gecis = { gorulen: Gorulen | null; acilim: DenemeAcilimi | null; bitis: DenemeBitisi | null };

/**
 * Her cevap bir öncekine karşı. İlk cevap (`onceki` null) HİÇBİR ŞEY göstermez: 12. dakikada açılan
 * uygulama olmuş bir şeyi yeniden oynatmaz. trial null → görülen sıfırlanır.
 */
export const gecisBul = (onceki: Gorulen | null, trial: DenemeDurumu | null, simdi: number): Gecis => {
  if (!trial) return { gorulen: null, acilim: null, bitis: null };
  const elde = eldekiler(trial, simdi);
  const gorulen: Gorulen = {
    acilanlar: trial.unlocked.map(u => u.tier),
    klavyeler: elde.map(k => [k.id, k.tier]),
    bitti: trial.ended,
  };
  let acilim: DenemeAcilimi | null = null;
  let bitis: DenemeBitisi | null = null;
  if (onceki) {
    if (!onceki.bitti && !trial.ended) {
      // 10. ve 20. dakika (atMs > 0): 0. dakikanın Paragon'u strike'ındır, sinema değil.
      const yeni = trial.unlocked.filter(u => u.atMs > 0 && !onceki.acilanlar.includes(u.tier));
      const u = yeni[yeni.length - 1];
      if (u) acilim = { tier: u.tier, plus: u.plus, keyboardId: elde.find(k => k.tier === u.tier)?.id ?? null, replay: false };
    } else if (!onceki.bitti && trial.ended) {
      const tiers = onceki.klavyeler.map(([, t]) => t);
      if (tiers.length > 0) bitis = { tiers, replay: false };
    } else {
      // Bitişten sonra: replay klavyesi gelir (5 dk) ve gider.
      const eskiIdler = new Set(onceki.klavyeler.map(([id]) => id));
      const gelen = elde.filter(k => !eskiIdler.has(k.id));
      const k = gelen[gelen.length - 1];
      if (k) acilim = { tier: k.tier, plus: k.plus, keyboardId: k.id, replay: true };
      const yeniIdler = new Set(elde.map(x => x.id));
      const giden = onceki.klavyeler.filter(([id]) => !yeniIdler.has(id)).map(([, t]) => t);
      if (giden.length > 0) bitis = { tiers: giden, replay: true };
    }
  }
  return { gorulen, acilim, bitis };
};

// ── üst çubuk çipi ──────────────────────────────────────────────────────────────────────────

export type UstBarCipi = { tier: string; ad: string; kalanMs: number; bitiyor: boolean };

/**
 * Kademe adı — web 221 `tierName(trial.tier)` · iOS 267 `SKOrsMetin.kademeAdi(d.tier)` ile aynı
 * kaynak (`terminal/bicim.ts` `BANTLAR` = iOS `SKKlavyeMerdiveni`). Kademe adları özel addır, TR'de de
 * İngilizce. Bilinmeyen kademe ham haliyle (ad uydurulmaz).
 */
export const kademeAdi = (tier: string): string => BANTLAR.find(b => b.id === tier)?.ad ?? tier;

/** Canlı, bitiyor ya da replay → çip; yok/bitti → null (GUIDE). */
export const ustBarCipi = (g: DenemeGorunumu, trial: DenemeDurumu | null): UstBarCipi | null => {
  if (!trial || g.faz === 'yok' || g.faz === 'bitti') return null;
  const tier = g.klavye?.tier ?? trial.unlocked[trial.unlocked.length - 1]?.tier ?? 'paragon';
  return { tier, ad: kademeAdi(tier), kalanMs: g.kalanMs, bitiyor: g.kalanMs <= BITIYOR_MS };
};

/** Web `fmtClock`: m:ss, saniye yukarı yuvarlanır. */
export const sureMetni = (ms: number): string => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * `TRIAL mm:ss · <KADEME>`; son 30 sn `TRIAL ENDS mm:ss · <KADEME>` (web `appbar:trial*`).
 * ⚠ Kademe adı İngilizce özel addır: rozet rolü büyük harf basar ve TR'de `toLocaleUpperCase('tr')`
 *   "Ancient"i "ANCİENT" yapardı. Ad burada dilden bağımsız büyütülür (rozet bir daha dokunmaz).
 */
export const cipMetni = (c: UstBarCipi, t: (anahtar: string, varsayilan: string) => string): string => {
  const bas = c.bitiyor ? t('sk.bar.trial.ends', 'TRIAL ENDS') : t('sk.bar.trial', 'TRIAL');
  return `${bas} ${sureMetni(c.kalanMs)} · ${c.ad.toUpperCase()}`;
};
