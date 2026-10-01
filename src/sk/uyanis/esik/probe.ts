/**
 * Geliştirme PROBE'u (A-8) — iOS `-skEsik` · `-skBeat <vuruş>` başlatma
 * argümanlarının Android karşılığı. RN'de argüman yok: yalnız `__DEV__`te dev
 * menüsüne iki satır eklenir ("SK · eşik probe" · "SK · uyanış probe"), seçim
 * AsyncStorage'da (`sk_dev_*`) tutulur ve uygulama yeniden yüklenir. Release'te
 * hiçbir şey okunmaz, menü eklenmez. Sahte veri yok: probe yalnız KAPIYI açar;
 * vuruşun ihtiyacı gerçek kaynaktan gelir, yoksa dürüst OFFLINE.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DevSettings } from 'react-native';
import { VURUSLAR, vurusMu } from '../cekirdek/vuruslar';
import { uyanisProbu } from '../servis/kayit';

const ESIK = 'sk_dev_esik';
const VURUS = 'sk_dev_beat';
let esik = false;
let yuklendi: Promise<void> | null = null;

export const esikProbuAcik = () => esik;

export const devProbeYukle = (): Promise<void> => {
  if (!__DEV__) return Promise.resolve();
  if (yuklendi) return yuklendi;
  yuklendi = (async () => {
    try {
      esik = (await AsyncStorage.getItem(ESIK)) === 'true';
      const v = await AsyncStorage.getItem(VURUS);
      if (v && vurusMu(v)) uyanisProbu.ac(v);
    } catch {}
    try {
      DevSettings.addMenuItem?.('SK · eşik probe aç/kapa', async () => {
        await AsyncStorage.setItem(ESIK, esik ? 'false' : 'true');
        DevSettings.reload();
      });
      DevSettings.addMenuItem?.('SK · uyanış probe: sıradaki vuruş', async () => {
        const v = await AsyncStorage.getItem(VURUS);
        const i = v && vurusMu(v) ? VURUSLAR.indexOf(v) + 1 : 0;
        if (i >= VURUSLAR.length) await AsyncStorage.removeItem(VURUS);
        else await AsyncStorage.setItem(VURUS, VURUSLAR[i]);
        DevSettings.reload();
      });
    } catch {}
  })();
  return yuklendi;
};

/**
 * SK kabuğunun girişi (orkestra 10-01, iOS paritesi): uyanış çekmece yolu
 * değil; iOS'taki gibi yalnız probe açar (`-skBeat` ↔ dev menüsü "uyanış
 * probe"). Kabuk ilk kurulduğunda probe'da vuruş seçiliyse süreç başına BİR
 * KEZ `true` döner, kabuk `SkUyanis`i iter. Release'te hep `false`.
 */
let kabuktaAcildi = false;
export const uyanisProbuKabukta = async (): Promise<boolean> => {
  if (!__DEV__ || kabuktaAcildi) return false;
  await devProbeYukle();
  if (kabuktaAcildi || uyanisProbu.baslangic() == null) return false;
  kabuktaAcildi = true;
  return true;
};
