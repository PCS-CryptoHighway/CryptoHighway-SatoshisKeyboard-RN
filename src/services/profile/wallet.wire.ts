/**
 * Server "memory core" tel sözleşmesi → RN `IWallet` — saf fonksiyonlar.
 *
 * Sunucuda cüzdan alanının adı değişti (Prisma `MemoryCore`,
 * `MemoryCorePoolBalance`); para aynı para, yalnız adlar yeni:
 *   p1xBalance / p1xReserved  → usdBalance / usdReserved
 *   memoryCoreId              → walletId
 *   strategyMode MISSION_FOLLOW → SIGNAL_FOLLOW (RN ekranlarının adı)
 * Sunucu ayrıca `marketAvailableP1x` gönderir: oyuncunun şu an riske
 * atabileceği tutar (`null` = hesaplanamadı, `0` ile aynı şey değil).
 * Ekranlar `IWallet` konuşmaya devam eder; çeviri tek yerde, burada.
 */
import { IWallet, StrategyMode } from './profile.types';

type Raw = Record<string, any>;

const WIRE_TO_STRATEGY: Record<string, StrategyMode> = {
  BARBELL: 'BARBELL',
  MISSION_FOLLOW: 'SIGNAL_FOLLOW',
};

const STRATEGY_TO_WIRE: Record<StrategyMode, 'BARBELL' | 'MISSION_FOLLOW'> = {
  BARBELL: 'BARBELL',
  SIGNAL_FOLLOW: 'MISSION_FOLLOW',
};

export const toWireStrategyMode = (mode: StrategyMode) => STRATEGY_TO_WIRE[mode];

const amount = (v: unknown): string => (v == null ? '0' : String(v));

export const fromMemoryCore = (raw: Raw | null | undefined): IWallet => {
  const src: Raw = raw ?? {};
  return {
    ...src,
    id: src.id,
    userId: src.userId,
    mode: src.mode,
    distributionType: src.distributionType,
    strategyMode: WIRE_TO_STRATEGY[src.strategyMode] ?? src.strategyMode,
    usdBalance: amount(src.p1xBalance ?? src.usdBalance),
    usdReserved: amount(src.p1xReserved ?? src.usdReserved),
    marketAvailableUsd:
      src.marketAvailableP1x === undefined
        ? undefined
        : src.marketAvailableP1x === null
        ? null
        : String(src.marketAvailableP1x),
    poolBalances: Array.isArray(src.poolBalances)
      ? src.poolBalances.map((pb: Raw) => ({
          ...pb,
          walletId: pb.memoryCoreId ?? pb.walletId,
          usdBalance: amount(pb.p1xBalance ?? pb.usdBalance),
          usdReserved: amount(pb.p1xReserved ?? pb.usdReserved),
        }))
      : [],
    distributions: Array.isArray(src.distributions)
      ? src.distributions.map((d: Raw) => ({
          ...d,
          walletId: d.memoryCoreId ?? d.walletId,
        }))
      : [],
    createdAt: src.createdAt,
    updatedAt: src.updatedAt,
  } as IWallet;
};

/**
 * Ayar yazımının yanıtı (`PATCH /memory-cores/strategy-mode` …) ham
 * satırdır: havuz satırları yoktur ve üst düzey `p1xBalance` kolonunun
 * havuz toplamına eşit olduğu garanti değildir (toplamı yalnız
 * `GET /users/:id/memory-core` hesaplar, `memoryCore.service.ts`).
 * Bu yüzden buradan yalnız ayar alanları alınır; bakiye alanları
 * gönderilmez ki önceki (doğru) bakiye ezilmesin.
 */
export const fromMemoryCoreSettings = (
  raw: Raw | null | undefined,
): Partial<IWallet> => {
  const src: Raw = raw ?? {};
  const out: Partial<IWallet> = {};
  if (src.id !== undefined) out.id = src.id;
  if (src.userId !== undefined) out.userId = src.userId;
  if (src.mode !== undefined) out.mode = src.mode;
  if (src.distributionType !== undefined) out.distributionType = src.distributionType;
  if (src.strategyMode !== undefined) {
    out.strategyMode = WIRE_TO_STRATEGY[src.strategyMode] ?? src.strategyMode;
  }
  if (src.updatedAt !== undefined) out.updatedAt = src.updatedAt;
  return out;
};
