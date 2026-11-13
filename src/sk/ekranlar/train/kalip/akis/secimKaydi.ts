/**
 * TRAIN · P18 SIRADAKİ seçiminin tek yuva yerel kaydı (X210, iOS `SKP18SecimKaydi` 4a783bda) — TEK erişim yeri; kural
 * `akis/sunum` (`kayitliSecim` · `secimKaydiSilinir`). Ekran (`KalipAkis`) okur ve yazar; sefer bitince oyuncu kalıbı değil
 * karneyi gördüğünden silme hem ekranda hem `P18Karnesi`nde çağrılır. Kayıt okunamazsa bugünkü davranış (seçim yok).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SECIM_ANAHTARI, kayitliSecim, secimKaydi, secimKaydiSilinir } from './sunum';

export const oku = async (seferId: string, seferAcik: boolean, semboller: readonly string[]): Promise<string | null> => {
  try {
    return kayitliSecim(await AsyncStorage.getItem(SECIM_ANAHTARI), seferId, seferAcik, semboller);
  } catch {
    return null;
  }
};

export const yaz = (seferId: string, sembol: string): void => {
  AsyncStorage.setItem(SECIM_ANAHTARI, secimKaydi(seferId, sembol)).catch(() => undefined);
};

export const temizle = async (seferId: string, seferAcik: boolean): Promise<void> => {
  try {
    if (secimKaydiSilinir(await AsyncStorage.getItem(SECIM_ANAHTARI), seferId, seferAcik)) await AsyncStorage.removeItem(SECIM_ANAHTARI);
  } catch {
    // okunamayan depo: bir şey silinmez (bir sonraki yazım tek yuvayı ezer).
  }
};
