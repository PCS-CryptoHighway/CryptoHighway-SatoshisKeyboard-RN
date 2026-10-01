import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * ROTA DEFTERİ — Google ürün kimliği → (sunucu tipi, sunucu kimliği).
 * iOS ikizi `IAPManager.swift › rememberRoute/grantRoutes` (`iap.grantRoutes.v1`).
 *
 * Neden: kurtarma yolu (`availablePurchases`) satın alma anındaki katalog
 * olmadan gelir (reinstall, çökme). Ürün dizesinden sunucu tipini TAHMİN
 * etmek yerine, satın alma başlarken ne istendiği yazılır; kurtarma aynı
 * kanonik isteği gönderir. Sır değildir; kimlik taşımaz.
 */
// SUBS (PLAY-PARA 2026-10-01): abonelik alımı da rotasını yazar; tek dinleyici
// (`odemeMerkezi`) onu tek seferlik yola göndermez.
export type GrantRoute = { type: 'ITEM' | 'TOPUP' | 'PACK' | 'SUBS'; backendId: string };

const KEY = 'iap.grantRoutes.v1';

async function oku(): Promise<Record<string, GrantRoute>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, GrantRoute>) : {};
  } catch {
    return {};
  }
}

export async function rotaHatirla(googleProductId: string, rota: GrantRoute): Promise<void> {
  const map = await oku();
  map[googleProductId] = rota;
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    // Defter yazılamadıysa satın alma yine başlar; kurtarma ürün dizesine düşer.
  }
}

export async function rotaBul(googleProductId: string): Promise<GrantRoute | undefined> {
  const map = await oku();
  return map[googleProductId];
}
