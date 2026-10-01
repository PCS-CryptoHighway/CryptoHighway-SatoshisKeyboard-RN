/**
 * A-15 · Android bildirim izni — iOS `UNAuthorizationStatus`un ÜÇ durumu.
 *
 * iOS dersi (PK-surec-12): "hiç sorulmadı" ile "reddedildi" tek bit'e
 * sıkışırsa ekran olmayan bir durumu iddia eder. Android karşılığı:
 *   · API ≥ 33 — `POST_NOTIFICATIONS` çalışma anı izni. `check()` true →
 *     `izinli`. Değilse: son istek `never_ask_again` döndüyse → `reddedildi`
 *     (tek dönüş yolu sistem Ayarları); yoksa → `sorulmadi` (primer + istek;
 *     Android reddi bir kez daha sormaya izin verir).
 *   · API < 33 — izin yüklemede verilir; oyuncu sistem Ayarları'ndan kapatmış
 *     olabilir: `hasPermission()` (NotificationManagerCompat) → `izinli` |
 *     `reddedildi`.
 *
 * OKUMA ile İSTEME ayrıdır: `izinDurumu()` asla diyalog açmaz; istek yalnız
 * `izinIste()`den, o da yalnız primer'ın onay tuşundan çağrılır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, PermissionsAndroid, Platform } from 'react-native';
import { getMessaging, hasPermission } from '@react-native-firebase/messaging';

export type IzinDurumu = 'sorulmadi' | 'izinli' | 'reddedildi';

/** Son isteğin sonucu (yalnız `never_ask_again` kalıcıdır). */
const SON_ISTEK = 'sk_bildirim_izin_son_istek';

const yeniAndroid = () => Platform.OS === 'android' && Number(Platform.Version) >= 33;

export const izinDurumu = async (): Promise<IzinDurumu> => {
  if (yeniAndroid()) {
    const izin = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    if (izin) return 'izinli';
    const son = await AsyncStorage.getItem(SON_ISTEK).catch(() => null);
    return son === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ? 'reddedildi' : 'sorulmadi';
  }
  // FCM `AuthorizationStatus`: 1 AUTHORIZED · 2 PROVISIONAL · 3 EPHEMERAL · 0 DENIED · -1 NOT_DETERMINED.
  const s = await hasPermission(getMessaging());
  if (s === 1 || s === 2 || s === 3) return 'izinli';
  return s === -1 ? 'sorulmadi' : 'reddedildi';
};

/** Sistem diyaloğunun TEK çıkışı. Durum çıkarımla değil, yeniden OKUMAYLA döner. */
export const izinIste = async (): Promise<IzinDurumu> => {
  if (yeniAndroid()) {
    const sonuc = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    await AsyncStorage.setItem(SON_ISTEK, sonuc).catch(() => undefined);
  }
  return izinDurumu();
};

/** iOS `UIApplication.openSettingsURLString` — uygulamanın sistem ayar sayfası. */
export const sistemAyarlariniAc = () => Linking.openSettings().catch(() => undefined);
