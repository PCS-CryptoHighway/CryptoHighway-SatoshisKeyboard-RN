/**
 * SINANMA DEFTERİ (THE PROVING) — Android kapısı (A-17; iOS `ProvingService` +
 * `ProvingViewModel` + `ProvingDususKopru` + `ReckoningCore`un kullanılan yarısı).
 *
 * İki AYRI okuma, bilerek (iOS gerekçesi): deneme satırları defterin kendi
 * ucundan (`GET /refinement/proving`), düşüş satırları terminalin kapanmış
 * pozisyon ucundan (`GET /active-intel?query=status==CLOSED`). Biri düşerse
 * öteki susmaz.
 *
 * HESAP SUNUCUNUN: `gosterilen` · `senin` · `bantPuan` · `kademe` · `yuzdeGoster`
 * cevapta gelir; burada yeniden hesaplanmaz. Defter boşken üç sayı `null`dır —
 * `0` DEĞİL ("%0 gösterildi" bir yalandır).
 */
import { apiClient } from '../../../../services/apiClient';
import { BAYAT_PENCERESI_MS, defterDeposu } from '../ortak/depo';
import { diziMi, nesneMi, oku, type Okuma } from '../ortak/okuma';
import { isoTarih } from '../ortak/bicim';

// ── Sunucu `getProvingLedger` çıktısının aynası (Server `refinement.service.ts`) ──

export type ProvingKademesi = {
  kimlik: string;
  enAzDeneme: number;
  bantPuan: number;
  yuzdeGoster: boolean;
  kanitDili: boolean;
  token: string;
};

export type ProvingSatiriTel = {
  tarih: string;
  itemCode: string;
  seviye: number;
  /** 🔴 DİZE — `Decimal(7,4)` olduğu gibi; `number`a çevrilip yeniden biçimlenmez. */
  gosterilenOran: string;
  parsomen: number;
  esitSeviyeKurbani: boolean;
  tuttu: boolean;
};

export type ProvingOkumasiTel = {
  deneme: number;
  karsilik: number;
  gosterilen: number | null;
  senin: number | null;
  bantPuan: number | null;
  yuzdeGoster: boolean;
  kanitDili: boolean;
  kademe: ProvingKademesi;
  acilisTarihi: string | null;
  tavan: number;
  kirpildi: boolean;
  satirlar: ProvingSatiriTel[];
};

export type ProvingSatiri = Omit<ProvingSatiriTel, 'tarih'> & { tarih: Date; id: string };
export type ProvingOkumasi = Omit<ProvingOkumasiTel, 'acilisTarihi' | 'satirlar'> & {
  acilisTarihi: Date | null;
  satirlar: ProvingSatiri[];
};

const sayiYaDaNull = (v: unknown) => v === null || typeof v === 'number';

export const provingTelMi = (v: unknown): v is ProvingOkumasiTel =>
  nesneMi(v) &&
  typeof v.deneme === 'number' &&
  typeof v.karsilik === 'number' &&
  sayiYaDaNull(v.gosterilen) &&
  sayiYaDaNull(v.senin) &&
  sayiYaDaNull(v.bantPuan) &&
  typeof v.yuzdeGoster === 'boolean' &&
  typeof v.kanitDili === 'boolean' &&
  nesneMi(v.kademe) &&
  typeof v.kademe.kimlik === 'string' &&
  typeof v.tavan === 'number' &&
  typeof v.kirpildi === 'boolean' &&
  diziMi(v.satirlar) &&
  v.satirlar.every(
    s => nesneMi(s) && typeof s.tarih === 'string' && typeof s.gosterilenOran === 'string' && typeof s.tuttu === 'boolean',
  );

/** Tel → ekran: yalnız tarih ayrıştırılır; sayı değişmez. Okunamayan tarih satırı DÜŞÜRMEZ — biçim hatasıdır. */
export const provingCoz = (t: ProvingOkumasiTel): ProvingOkumasi | null => {
  const satirlar: ProvingSatiri[] = [];
  for (const s of t.satirlar) {
    const tarih = isoTarih(s.tarih);
    if (!tarih) return null;
    satirlar.push({ ...s, tarih, id: `${tarih.getTime() / 1000}-${s.itemCode}-${s.seviye}` });
  }
  return { ...t, acilisTarihi: isoTarih(t.acilisTarihi), satirlar };
};

/** GET /refinement/proving — TOKEN SAHİBİNİN KENDİ defteri (kimlik gövdeden geçmez). */
export const provingOku = async (): Promise<Okuma<ProvingOkumasi>> => {
  const o = await oku(apiClient.get<ProvingOkumasiTel>('/refinement/proving'), provingTelMi);
  if (o.hata !== undefined) return o;
  const c = provingCoz(o.veri);
  return c ? { veri: c } : { hata: 'unexpected response shape' };
};

// ── DÜŞÜŞ YARISI (iOS `ReckoningCore` + `ProvingDususKopru`) ─────────────────

export type ReckoningOutcome = 'market' | 'stop';

/** iOS `ReckoningOutcome.localizationKey`. */
export const sonucAnahtari = (o: ReckoningOutcome) =>
  o === 'market' ? 'reckoning.line.outcome.liquidation' : 'reckoning.line.outcome.stop';

/**
 * iOS `ReckoningOutcome.from(closeReason:)` — KAPSAM ÇEKİRDEĞİN: `MANUAL`
 * kapanış bir düşüş DEĞİLDİR ve satır doğurmaz.
 */
export const sonucOku = (ham: unknown): ReckoningOutcome | null => {
  const s = typeof ham === 'string' ? ham.toUpperCase() : '';
  if (s === 'LIQUIDATION') return 'market';
  if (s === 'STOP_LOSS') return 'stop';
  return null;
};

export type DususSatiri = {
  id: string;
  symbol: string;
  leverage: number;
  closedAt: Date;
  isLong: boolean;
  /** Fiyatlar DİZE (sunucunun ondalığı); biçim `kesinPara`, hesap yalnız mesafe için. */
  entryPrice: string;
  declaredLevel: string;
  closePrice: string;
  took: string;
  hasStop: boolean;
  outcome: ReckoningOutcome;
};

const ondalikDize = (v: unknown): string | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return v.trim();
  return null;
};

/**
 * iOS `ProvingDususKopru.satirlar` — kapanmış pozisyon → düşüş satırı.
 * Eksik/ölçüsüz alan (fiyat yok · ilan edilen seviye yok) satır DOĞURMAZ:
 * yarım bir satır tam bir satır gibi görünürdü.
 */
export const dususSatirlari = (pozisyonlar: unknown[]): DususSatiri[] =>
  pozisyonlar.flatMap(p => {
    if (!nesneMi(p)) return [];
    const outcome = sonucOku(p.closeReason);
    if (!outcome) return [];
    const closedAt = isoTarih(p.closedAt);
    const giris = ondalikDize(p.entryPrice);
    const kapanis = ondalikDize(p.closePrice);
    const marj = ondalikDize(p.marginUsd);
    // İLAN EDİLEN SEVİYE — hangi kapanışsa ONUN ilan edildiği sayı.
    const ilan = ondalikDize(outcome === 'stop' ? p.stopLossPrice : p.liquidationPrice);
    if (!closedAt || giris === null || kapanis === null || marj === null || ilan === null) return [];
    return [
      {
        id: String(p.id),
        symbol: String(p.symbol ?? ''),
        leverage: typeof p.leverage === 'number' ? p.leverage : 1,
        closedAt,
        isLong: String(p.direction ?? 'LONG').toUpperCase() !== 'SHORT',
        entryPrice: giris,
        declaredLevel: ilan,
        closePrice: kapanis,
        took: marj,
        hasStop: p.stopLossPrice !== null && p.stopLossPrice !== undefined,
        outcome,
      },
    ];
  });

/**
 * iOS `ReckoningRow.distanceFromDeclared` = |kapanış − ilan| / ilan; ilan 0 ise yok.
 * Yalnız ekrandaki "%.2f%%" için; iOS da burada `Double`a çevirir.
 */
export const ilandanMesafe = (s: DususSatiri): number | null => {
  const ilan = Number(s.declaredLevel);
  if (!ilan) return null;
  return Math.abs(Number(s.closePrice) - ilan) / ilan;
};

/** Kapanmış pozisyon okumasının tavanı (iOS `DUSUS_TAVANI`). Kırpma ekranda söylenir. */
export const DUSUS_TAVANI = 50;

/** GET /active-intel?limit=50&query=status==CLOSED — iOS `PositionsService.getPositions(status: "CLOSED")`. */
export const dususleriOku = async (): Promise<Okuma<DususSatiri[]>> => {
  const o = await oku(
    apiClient.get<unknown[]>('/active-intel', { params: { limit: DUSUS_TAVANI, query: ['status==CLOSED'] } }),
    diziMi,
  );
  return o.hata !== undefined ? o : { veri: dususSatirlari(o.veri) };
};

// ── Depolar (iOS `ProvingViewModel.shared`: iki yarı, iki ayrı hata) ─────────

export const useProvingDeposu = defterDeposu(provingOku);
export const useDususDeposu = defterDeposu(dususleriOku);

/** iOS `ProvingViewModel.okuIfStale` — düşüşler her okumada tazelenir (iOS `oku()` ikisini birden çağırır). */
export const provingOkuIfStale = () => {
  const p = useProvingDeposu.getState();
  const s = p.sonOkuma;
  if (s !== undefined && Date.now() - s < BAYAT_PENCERESI_MS) return;
  useDususDeposu.getState().oku();
  p.oku();
};
