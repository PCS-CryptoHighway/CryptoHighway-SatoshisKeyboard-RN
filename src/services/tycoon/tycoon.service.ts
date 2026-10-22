/**
 * LFA Laser — Server pasif hasadı (RN Blok 340 · KARAR 112 · 54 · 53 · 73; iOS `TycoonService.swift` aynası).
 *
 *   GET  /v3/tycoon/overload/preview → { data: { pendingAmount, offlineHours, capped, baselineAt,
 *                                        calculatedAt, canClaim, ratePerHour, maxHours } }  (SALT OKUR)
 *   POST /v3/tycoon/overload         → { data: { claimed, amount, offlineHours, ratePerHour?, maxHours? } }
 *
 * Tutar, oran, tavan, eşik ve kapı YALNIZ Server'dan (`tycoon.service.ts` `hesaplaBirikim` tek kaynak);
 * istemci hiçbirini sabit yazmaz — gösterilen sayı DTO'nun sayısıdır. Tutarlar P1X dizesidir, ekranda
 * sanal $ (÷100) olarak `sk/para/sanalDolar` ile biçimlenir. Hatalar: 401 · 403 `ACCOUNT_LINK_REQUIRED`
 * (KARAR 54 a: toplama Apple/Google bağlamasına bakar; birikim korunur) · 500.
 *
 * ⚠ OKUNAMADI ≠ BOŞ (`gunlukDonus.service` kuralı): ağ/HTTP hatası ve sözleşmeye uymayan gövde
 *   `{ tur: 'hata' }` döner; eksik alan sıfırla DOLDURULMAZ. Zorunlu alan eksikse ya da tipi
 *   yanlışsa yanıtın tamamı okunamadı sayılır (iOS `Decodable`).
 */
import { apiClient } from '../apiClient';

export type TycoonOnizleme = {
  /** Şu an toplansa ödenecek P1X (claim ile birebir, Server dizesi). */
  pendingAmount: string;
  offlineHours: number;
  /** Ham süre Server tavanına ulaştı mı (aciliyet dili değil, olgu). */
  capped: boolean;
  baselineAt: string;
  calculatedAt: string;
  /** KARAR 54 (b): `false` → birikim görünür, "Topla" yerine bağlama yolu. */
  canClaim: boolean;
  /** Saat başına P1X — Server `RATE_META`. */
  ratePerHour: string;
  /** Birikim tavanı (saat) — Server `RATE_META`. */
  maxHours: number;
};

export type TycoonHasat = {
  claimed: boolean;
  amount: string;
  offlineHours: number;
  ratePerHour?: string;
  maxHours?: number;
};

export type TycoonHatasi = { durum?: number; kod?: string; mesaj: string };
export type TycoonSonuc<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; hata: TycoonHatasi };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
/** P1X tutarı: rakamlardan oluşan dize (Server `amount.toString()`). */
const tutar = (v: unknown): v is string => metin(v) && /^\d+$/.test(v);

export const tycoonOnizlemeCoz = (v: unknown): TycoonOnizleme | undefined => {
  if (!nesne(v)) return undefined;
  const { pendingAmount, offlineHours, capped, baselineAt, calculatedAt, canClaim, ratePerHour, maxHours } = v;
  if (!tutar(pendingAmount) || !sayi(offlineHours) || !mantik(capped) || !metin(baselineAt) || !metin(calculatedAt)) {
    return undefined;
  }
  if (!mantik(canClaim) || !tutar(ratePerHour) || !sayi(maxHours)) return undefined;
  return { pendingAmount, offlineHours, capped, baselineAt, calculatedAt, canClaim, ratePerHour, maxHours };
};

export const tycoonHasatCoz = (v: unknown): TycoonHasat | undefined => {
  if (!nesne(v) || !mantik(v.claimed) || !tutar(v.amount) || !sayi(v.offlineHours)) return undefined;
  const h: TycoonHasat = { claimed: v.claimed, amount: v.amount, offlineHours: v.offlineHours };
  // Oran meta'sı isteğe bağlı (iOS opsiyonel okur); varsa tipi doğru olmalı.
  if (v.ratePerHour !== undefined && v.ratePerHour !== null) {
    if (!tutar(v.ratePerHour)) return undefined;
    h.ratePerHour = v.ratePerHour;
  }
  if (v.maxHours !== undefined && v.maxHours !== null) {
    if (!sayi(v.maxHours)) return undefined;
    h.maxHours = v.maxHours;
  }
  return h;
};

type HamYanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };

const al = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<TycoonSonuc<T>> => {
  let yanit: HamYanit;
  try {
    yanit = await istek();
  } catch (e) {
    return { tur: 'hata', hata: { mesaj: String(e) } };
  }
  if (yanit.error) {
    return { tur: 'hata', hata: { durum: yanit.error.status, kod: yanit.error.code, mesaj: yanit.error.message ?? '' } };
  }
  const veri = coz(yanit.data);
  return veri === undefined ? { tur: 'hata', hata: { mesaj: 'decode' } } : { tur: 'tamam', veri };
};

/** Önizleme — hiçbir yazma yapmaz (Server `previewPassiveHarvest`). */
export const tycoonOnizleOku = (): Promise<TycoonSonuc<TycoonOnizleme>> =>
  al(() => apiClient.get('/v3/tycoon/overload/preview'), tycoonOnizlemeCoz);

/** Hasat — gövdesiz; pencere, tutar ve kapı Server'da (`claimPassiveHarvest`). */
export const tycoonTopla = (): Promise<TycoonSonuc<TycoonHasat>> =>
  al(() => apiClient.post('/v3/tycoon/overload'), tycoonHasatCoz);

/** 403 `ACCOUNT_LINK_REQUIRED` — KARAR 53/54 ödül kapısı (bağlama yolu). */
export const hesapBaglamaGerekli = (h: TycoonHatasi | undefined): boolean =>
  h?.durum === 403 && h.kod === 'ACCOUNT_LINK_REQUIRED';
