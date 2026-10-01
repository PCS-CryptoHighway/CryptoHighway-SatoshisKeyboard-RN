/* eslint-disable no-bitwise -- Ed25519/SHA-512/base64 bit aritmetiği; dosya boyunca kasıtlı (emsal A-4 hesapJetonu.ts) */
/**
 * İmzalı işlem kaydının KANONU ve doğrulaması (A-9) — iOS `SKIslemDogrulama`
 * + `SKIslemKaydi.kanonik` karşılığı.
 *
 * Kanon Server `sk-piyasa/trade-log.rules.ts` › `canonicalTrade` (V2) AYNEN:
 * `k=v|…|costs=…`, sayı alanları `toFixed(8)`. JS'te aynı `toFixed` olduğu
 * için biçim farkı doğamaz (iOS `%.8f` ile kurar; burada sunucunun kendi
 * fonksiyonu). Bir basamak oynarsa imza tutmaz — biçim sözleşmenin parçası.
 *
 * DTO → kanon (Server `kapanisDto` yorumu · `tests/sk/sk-terminal.test.ts`
 * `dtodanKayit`): margin = marginUsd · size = sizeUsd · payout = payoutUsd ·
 * pnlNet = pnlNetUsd · openedAt/closedAt ISO → ms · mode fun → `play`,
 * ranked → `craft` · waived = false · costs.total.
 *
 * İMZASIZ KAYIT (S1-b.2 K4): `signature` null ⇒ kapanış anında sunucuda
 * anahtar yoktu; kısa kod yok, Verify denenmez, satır "unsigned" der.
 */
import { ed25519Dogrula } from './ed25519';

export type KanonKaydi = {
  id: string;
  marketId: string;
  side: string;
  leverage: number;
  margin: number;
  size: number;
  entryPrice: number;
  exitPrice: number;
  openedAt: number;
  closedAt: number;
  reason: string;
  payout: number;
  pnlNet: number;
  mode: string;
  waived: boolean;
  pnlPct: number;
  costsTotal: number;
};

// Server `SIGNED_FIELDS_V1` + `mode`, `waived`, `pnlPct` — sıra imzanın parçası.
const ALANLAR = [
  'id', 'marketId', 'side', 'leverage', 'margin', 'size', 'entryPrice', 'exitPrice',
  'openedAt', 'closedAt', 'reason', 'payout', 'pnlNet', 'mode', 'waived', 'pnlPct',
] as const;

/** Server `canonicalTrade(t)` ile aynı metin. */
export function kanonikMetin(t: KanonKaydi): string {
  const govde = ALANLAR.map(k => {
    const v = t[k];
    return `${k}=${typeof v === 'number' ? v.toFixed(8) : String(v)}`;
  }).join('|');
  return `${govde}|costs=${t.costsTotal.toFixed(8)}`;
}

/** Doğrulamanın girdisi — `ClosedTradeDTO`nun imzalı alanları. */
export type ImzaliKayitDTO = {
  id: string;
  marketId: string;
  side: string;
  mode: string;
  leverage: number;
  marginUsd: number;
  sizeUsd: number;
  entryPrice: number;
  exitPrice: number;
  openedAt: string;
  closedAt: string;
  reason: string;
  payoutUsd: number;
  pnlNetUsd: number;
  pnlPct: number;
  costs: { total: number };
  signature: string | null;
  signatureKeyId: string | null;
  signatureVersion: string | null;
};

export type ImzaAnahtari = { keyId: string; publicKey: string; alg: string };

/** Tarih çözülemezse `null` (imza denenmez, "Invalid" de denmez). */
export function kanonaCevir(t: ImzaliKayitDTO): KanonKaydi | null {
  const acilis = Date.parse(t.openedAt);
  const kapanis = Date.parse(t.closedAt);
  if (!Number.isFinite(acilis) || !Number.isFinite(kapanis)) return null;
  return {
    id: t.id,
    marketId: t.marketId,
    side: t.side,
    leverage: t.leverage,
    margin: t.marginUsd,
    size: t.sizeUsd,
    entryPrice: t.entryPrice,
    exitPrice: t.exitPrice,
    openedAt: acilis,
    closedAt: kapanis,
    reason: t.reason,
    payout: t.payoutUsd,
    pnlNet: t.pnlNetUsd,
    mode: t.mode === 'fun' ? 'play' : t.mode === 'ranked' ? 'craft' : t.mode,
    waived: false,
    pnlPct: t.pnlPct,
    costsTotal: t.costs.total,
  };
}

export type DogrulamaSonucu = 'gecerli' | 'gecersiz';

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Standart base64 → bayt; geçersiz karakter varsa `null`. */
export function base64Coz(s: string): Uint8Array | null {
  const t = s.replace(/[=]+$/, '');
  if (!/^[A-Za-z0-9+/]*$/.test(t) || t.length % 4 === 1) return null;
  const out = new Uint8Array(Math.floor((t.length * 3) / 4));
  let tampon = 0;
  let bit = 0;
  let j = 0;
  for (let i = 0; i < t.length; i++) {
    tampon = (tampon << 6) | B64.indexOf(t[i]);
    bit += 6;
    if (bit >= 8) {
      bit -= 8;
      out[j++] = (tampon >> bit) & 0xff;
    }
  }
  return out;
}

/** ASCII dışı da doğru (kanon bugün ASCII; id ve neden alanları için güvence). */
export function utf8(s: string): Uint8Array {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return Uint8Array.from(out);
}

/**
 * iOS `SKIslemDogrulama.dogrula`. `null` = denenmedi (imzasız kayıt ya da
 * anahtar yok); anahtar kimliği tutmuyorsa ya da biçim bozuksa `gecersiz`.
 */
export function kaydiDogrula(t: ImzaliKayitDTO, anahtar: ImzaAnahtari | null | undefined): DogrulamaSonucu | null {
  if (!t.signature || !t.signatureKeyId || !t.signatureVersion) return null;
  if (!anahtar) return null;
  if (anahtar.alg !== 'ed25519' || anahtar.keyId !== t.signatureKeyId) return 'gecersiz';
  const ham = base64Coz(anahtar.publicKey);
  const imza = base64Coz(t.signature);
  const kayit = kanonaCevir(t);
  if (!ham || ham.length !== 32 || !imza || !kayit) return 'gecersiz';
  return ed25519Dogrula(ham, utf8(kanonikMetin(kayit)), imza) ? 'gecerli' : 'gecersiz';
}

/** Satırdaki kısa kod: imzanın ilk 10 karakteri + "…" (prototip `slice(0, 10)`). */
export const kisaKod = (t: { signature: string | null }): string | null =>
  t.signature ? t.signature.slice(0, 10) + '…' : null;
