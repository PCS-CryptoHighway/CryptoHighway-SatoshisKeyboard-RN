/**
 * `pnlUpdate` WS yükü → satır PnL'i (X165 · DERSLER KARAR 153 K2; sözleşme `X165-S-SOZLESME.md` §1).
 *
 * Server baytları (`terminal.gozcu.ts` `Sk1PnlPayload`, `wssOnline.ts` `pcs:update` geçişi):
 *   SK_1  `{positionId,userId,pcs:"12.34",asOf:"…Z",rulesVersion:"SK_1"}`
 *   CH_13 `{positionId,userId,pcs:"-3.10"}` (asOf yok)
 * Alan adı **`pcs`**. 1.3 istemcisi `pnl` okuyordu; Server o adı hiç göndermedi → satır hiç yazılmıyordu (Ö6).
 * `pnl` yalnız eski yük için ikinci kaynaktır. `asOf` fiyatın anıdır (tik `meta.ts`), sunucu saati değil;
 * okunamazsa YOK sayılır (K3: sayı aynen, yaş satırı yok). `sk1` = kare `rulesVersion: 'SK_1'` taşıyor
 * (CH_13 kapısı: etiketsiz kare satıra yazılmaz — `canliPnlKaresiYazilir`). Okunamayan yük `null` (okunamadı ≠ 0).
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
 * CH_13 KAPISI (orkestra Ek karar 11-13 · KUYRUK X185): WS `pnlUpdate` satıra YALNIZ SK_1 karesiyse yazılır.
 * Etiketsiz (CH_13 worker) kare bugünkü gibi YAZILMAZ — çözücü `pcs`ye dönünce Classic satırı ilk kez Server'ın
 * `payable(calculatePnL)` değerini alırdı; bu, ölçülmemiş bir Classic davranış değişikliğidir (iki yazar titreşebilir).
 */
export const canliPnlKaresiYazilir = (t: PnlTeli): boolean => t.sk1;

/** `pnlUpdate` yükü tek nesne ya da dizi olabilir (eski toplu biçim); okunamayan öğe düşer. */
export const pnlListesiFromWire = (yuk: unknown): PnlTeli[] =>
  (Array.isArray(yuk) ? yuk : [yuk]).map(pnlFromWire).filter((x): x is PnlTeli => x !== null);
