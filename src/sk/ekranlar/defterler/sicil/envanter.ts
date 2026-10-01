/**
 * KULLANICI EŞYASI — iOS `Model/UserItem.swift` + `Model/ItemTier.swift`ın
 * bu iki defterin (SICIL · PROOF SKINS) kullandığı yarısı (A-17).
 *
 * Kaynak: `GET /users/:id/items` (Server `user.item.service.ts:getUserItems`
 * → `{ data, cursor, limit }`). Alanlar sunucunun yazdığı gibi; burada sayı
 * ya da cümle ÜRETİLMEZ.
 *
 * ⚠ React İÇE AKTARMAZ — saf veri + saf fonksiyon; birim testi doğrudan koşar.
 */
import { nesneMi } from '../ortak/okuma';

/** iOS `UserItem` — bu ekranların okuduğu alanlar. */
export type KullaniciEsyasi = {
  id: string;
  itemCode: string;
  quantity: number;
  level: number;
  consumable: boolean;
  name: string;
  /** iOS `imageUrl: String` — boş dize "görsel yok"tur. */
  imageUrl: string;
  createdAt: string | null;
  masteryCount: number | null;
  gildedAt: string | null;
  /** Sunucu `ItemAcquisition` kafesi (ham dize). Yoksa `null` — "bilinmiyor". */
  acquisition: string | null;
  /** Sunucunun kaynak cümlesi — OLDUĞU GİBİ. */
  sourceLabel: string | null;
};

const dizeYaDaYok = (v: unknown) => v === undefined || v === null || typeof v === 'string';
const sayiYaDaYok = (v: unknown) => v === undefined || v === null || (typeof v === 'number' && Number.isFinite(v));

/**
 * Tek satırın biçimi. iOS `Codable` bu alanlardan biri eksikse SAYFANIN
 * TAMAMINI düşürür; burada da biçimsiz satır sayfayı biçim hatası yapar
 * (sessizce atılan satır, sayılmayan bir kanıttır).
 */
export const esyaTelMi = (v: unknown): boolean =>
  nesneMi(v) &&
  typeof v.id === 'string' &&
  typeof v.itemCode === 'string' &&
  typeof v.quantity === 'number' &&
  typeof v.level === 'number' &&
  typeof v.consumable === 'boolean' &&
  typeof v.name === 'string' &&
  dizeYaDaYok(v.imageUrl) &&
  dizeYaDaYok(v.createdAt) &&
  sayiYaDaYok(v.masteryCount) &&
  dizeYaDaYok(v.gildedAt) &&
  dizeYaDaYok(v.acquisition) &&
  dizeYaDaYok(v.sourceLabel);

export const esyaSayfasiMi = (v: unknown): v is unknown[] => Array.isArray(v) && v.every(esyaTelMi);

/** Tel → model. `undefined` alanlar `null` olur (iOS `Optional` ile aynı anlam). */
export const esyaCoz = (v: Record<string, unknown>): KullaniciEsyasi => ({
  id: v.id as string,
  itemCode: v.itemCode as string,
  quantity: v.quantity as number,
  level: v.level as number,
  consumable: v.consumable as boolean,
  name: v.name as string,
  imageUrl: typeof v.imageUrl === 'string' ? v.imageUrl : '',
  createdAt: typeof v.createdAt === 'string' ? v.createdAt : null,
  masteryCount: typeof v.masteryCount === 'number' ? v.masteryCount : null,
  gildedAt: typeof v.gildedAt === 'string' ? v.gildedAt : null,
  acquisition: typeof v.acquisition === 'string' ? v.acquisition : null,
  sourceLabel: typeof v.sourceLabel === 'string' ? v.sourceLabel : null,
});

/** iOS `UserItem.isGilded` — sunucu gerçeği (`gildedAt != nil`); eşik YENİDEN hesaplanmaz. */
export const yaldizliMi = (e: KullaniciEsyasi): boolean => e.gildedAt !== null;

// ── Kademe (iOS `ItemTier.swift`) ────────────────────────────────────────

/** iOS `TierConstants` — sunucu `STANDARD_MAX` / `PARAGON_MAX` / `ANCIENT_MAX` aynası. */
export const TIER_SABITLERI = { standardMax: 10, paragonMax: 1010, ancientMax: 11010 } as const;

/** iOS `ItemTier.rawValue`. */
export type EsyaKademesi = 'STANDARD' | 'PARAGON' | 'ANCIENT' | 'PRIMAL_ANCIENT';

export type KademeBilgisi = { tier: EsyaKademesi; prefix: string; displayLevel: number | null };

/** iOS `TierDisplayInfo.from(internalLevel:)` — yalnız metin yarısı (renk ekran katmanında). */
export const kademeBilgisi = (internalLevel: number): KademeBilgisi => {
  const level = Math.max(0, internalLevel);
  const { standardMax, paragonMax, ancientMax } = TIER_SABITLERI;
  if (level < standardMax) return { tier: 'STANDARD', prefix: '', displayLevel: level === 0 ? null : level };
  if (level < paragonMax) {
    const dl = level - standardMax;
    return { tier: 'PARAGON', prefix: 'Paragon', displayLevel: dl === 0 ? null : dl };
  }
  if (level < ancientMax) {
    const dl = level - paragonMax;
    return { tier: 'ANCIENT', prefix: 'Ancient', displayLevel: dl === 0 ? null : dl };
  }
  return { tier: 'PRIMAL_ANCIENT', prefix: 'Primal Ancient', displayLevel: null };
};

/** iOS `formatItemName(_:level:)` — "Paragon +3 Keyboard". */
export const esyaAdi = (name: string, level: number): string => {
  const info = kademeBilgisi(level);
  const parcalar: string[] = [];
  if (info.prefix) parcalar.push(info.prefix);
  if (info.displayLevel !== null) parcalar.push(`+${info.displayLevel}`);
  parcalar.push(name);
  return parcalar.join(' ');
};

/** iOS `String.buyukHarf(.kod)` — kod/kanon adı: dil kuralı uygulanmaz (TR'de "İ" doğmaz). */
export const kodBuyukHarf = (s: string): string => s.toLocaleUpperCase('en-US');
