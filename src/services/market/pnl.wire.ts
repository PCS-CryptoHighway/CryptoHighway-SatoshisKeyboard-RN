/**
 * `pnlUpdate` WS yükü → satır PnL'i (X165 · DERSLER KARAR 153 K2; sözleşme `X165-S-SOZLESME.md` §1).
 *
 * Server baytları (`terminal.gozcu.ts` `Sk1PnlPayload`, `wssOnline.ts` `pcs:update` geçişi):
 *   SK_1  `{positionId,userId,pcs:"12.34",asOf:"…Z",rulesVersion:"SK_1"}`
 *   CH_13 `{positionId,userId,pcs:"-3.10"}` (asOf yok)
 * Alan adı **`pcs`**. 1.3 istemcisi `pnl` okuyordu; Server o adı hiç göndermedi → satır hiç yazılmıyordu (Ö6).
 * `pnl` yalnız eski yük için ikinci kaynaktır. `asOf` fiyatın anıdır (tik `meta.ts`), sunucu saati değil;
 * okunamazsa YOK sayılır (K3: sayı aynen, yaş satırı yok). `sk1` = kare `rulesVersion: 'SK_1'` taşıyor
 * (CH_13 kapısı, KARAR 156: etiketsiz kare satıra yazılmaz — `canliPnlKaresiYazilir`). Okunamayan yük `null` (okunamadı ≠ 0).
 */
export type PnlTeli = { positionId: string; pnl: number; sk1: boolean; asOf?: number };

/** ISO an → ms; dize değilse ya da çözülmüyorsa `undefined` (uydurma an yok). */
export const asOfMs = (v: unknown): number | undefined => {
  if (typeof v !== 'string' || v.length === 0) return undefined;
  const ms = Date.parse(v);
  return Number.isFinite(ms) ? ms : undefined;
};

const sayi = (v: unknown): number | undefined => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v !== 'string' || v.trim().length === 0) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

export const pnlFromWire = (yuk: unknown): PnlTeli | null => {
  if (!yuk || typeof yuk !== 'object') return null;
  const ham = yuk as Record<string, unknown>;
  if (typeof ham.positionId !== 'string' || ham.positionId.length === 0) return null;
  const pnl = sayi(ham.pcs ?? ham.pnl);
  if (pnl === undefined) return null;
  const sk1 = ham.rulesVersion === 'SK_1';
  const asOf = asOfMs(ham.asOf);
  return asOf === undefined
    ? { positionId: ham.positionId, pnl, sk1 }
    : { positionId: ham.positionId, pnl, sk1, asOf };
};

/**
 * CH_13 KAPISI — ÜRÜN KURALI (DERSLER KARAR 156, X185): WS `pnlUpdate` satıra YALNIZ SK_1 karesiyse yazılır.
 * `rulesVersion`suz / CH_13 (worker) kare Classic satırını YAZMAZ; satırın tek yazarı istemci kural yoludur. Formül
 * aynıdır, ama kare ≤ 5 sn eski aynı sayıyı yaşsız (`asOf` yok) getirir ve iki yazar titreşir (60.00 → 50.00 → 60.00);
 * 1.3'te de bu yol hiç çalışmadı (App Store davranışı). Yeniden açılma yalnız KARAR 156 (d) koşuluyla.
 */
export const canliPnlKaresiYazilir = (t: PnlTeli): boolean => t.sk1;

/** `pnlUpdate` yükü tek nesne ya da dizi olabilir (eski toplu biçim); okunamayan öğe düşer. */
export const pnlListesiFromWire = (yuk: unknown): PnlTeli[] =>
  (Array.isArray(yuk) ? yuk : [yuk]).map(pnlFromWire).filter((x): x is PnlTeli => x !== null);
