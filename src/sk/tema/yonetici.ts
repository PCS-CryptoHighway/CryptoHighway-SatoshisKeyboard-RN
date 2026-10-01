/**
 * Tema YÖNETİCİSİ — iOS `TemaYonetici` (A-7, 2026-10-01).
 *
 *   · `tema`       — oyuncunun seçtiği tema (kalıcı, anahtar `sk_tema`).
 *   · `yaziSecimi` — yazı seçimi (kalıcı, anahtar `sk_yazi`; `null` = Auto).
 *   · KAPSAM tema yöneticisinin değil kabuğun bilgisidir: `useFlagsStore.kabuk`
 *     (`sk_kabuk`, A-3). Etkin tema = Classic'te Classic teması (Pro), SK'de
 *     seçilen — iOS `etkinTema`nın aynısı (`roller.ts › etkinTema`).
 *
 * Anahtar adları iOS `UserDefaults` adlarıyla AYNI: hesap ortak, tercih de
 * aynı adla yaşar (A-10'un `sk_pil_*` emsali).
 *
 * ⚠ Seçici bugün oyuncuya açık değil: lansman listesi ∩ kontrast kapısı =
 *   yalnız Default (`seciciyeAcikTemalar`). Seçici ekranı M1-E'nin Android
 *   karşılığıdır (A-12); `sec()` her temayı kabul eder (iOS `sec` gibi), listeyi
 *   seçici süzer.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { useFlagsStore } from '../../store/flagsStore';
import { TEMALAR, VARSAYILAN_TEMA, YAZI_SECIMLERI, etkinTema, type SkTemaAdi, type SkYaziSecimi } from './cekirdek';

/** iOS `TemaYonetici.anahtar`. */
export const TEMA_ANAHTARI = 'sk_tema';
/** iOS `TemaYonetici.yaziAnahtari`. */
export const YAZI_ANAHTARI = 'sk_yazi';

export const temaAdiMi = (v: unknown): v is SkTemaAdi =>
  typeof v === 'string' && (TEMALAR as readonly string[]).includes(v);
export const yaziSecimiMi = (v: unknown): v is SkYaziSecimi =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(YAZI_SECIMLERI, v);

type TemaDurumu = {
  tema: SkTemaAdi;
  yaziSecimi: SkYaziSecimi | null;
  /** Kayıt okundu mu (okunamadıysa da `true`: varsayılanla devam). */
  yuklendi: boolean;
  /** Oyuncu bu açılışta seçim yaptı mı — geç gelen kayıt onu ezmesin. */
  dokunuldu: boolean;
  yukle: () => Promise<void>;
  sec: (yeni: SkTemaAdi) => Promise<void>;
  yaziSec: (yeni: SkYaziSecimi | null) => Promise<void>;
};

export const useSkTemaDurumu = create<TemaDurumu>((set, get) => ({
  tema: VARSAYILAN_TEMA,
  yaziSecimi: null,
  yuklendi: false,
  dokunuldu: false,

  yukle: async () => {
    let tema: SkTemaAdi = VARSAYILAN_TEMA;
    let yaziSecimi: SkYaziSecimi | null = null;
    try {
      const [t, y] = await Promise.all([AsyncStorage.getItem(TEMA_ANAHTARI), AsyncStorage.getItem(YAZI_ANAHTARI)]);
      if (t) {
        if (temaAdiMi(t)) tema = t;
        else if (__DEV__) console.warn(`[tema] tanınmayan tema adı "${t}" — ${TEMALAR.join(', ')}`);
      }
      if (yaziSecimiMi(y)) yaziSecimi = y;
    } catch {}
    if (get().dokunuldu) return set({ yuklendi: true });
    set({ tema, yaziSecimi, yuklendi: true });
  },

  sec: async yeni => {
    if (get().tema === yeni) return;
    set({ tema: yeni, dokunuldu: true });
    try {
      await AsyncStorage.setItem(TEMA_ANAHTARI, yeni);
    } catch {}
  },

  yaziSec: async yeni => {
    if (get().yaziSecimi === yeni) return;
    set({ yaziSecimi: yeni, dokunuldu: true });
    try {
      if (yeni) await AsyncStorage.setItem(YAZI_ANAHTARI, yeni);
      else await AsyncStorage.removeItem(YAZI_ANAHTARI);
    } catch {}
  },
}));

/** Kayıt bir kez okunur (ilk `useTema()` tetikler). */
let yuklemeBasladi = false;
export const temaKaydiniOku = () => {
  if (yuklemeBasladi) return;
  yuklemeBasladi = true;
  useSkTemaDurumu.getState().yukle();
};

/** Hook dışı okuma (iOS `TemaYonetici.ortak.etkinTema`): Classic → Pro. */
export const simdikiEtkinTema = (): SkTemaAdi =>
  etkinTema(useSkTemaDurumu.getState().tema, useFlagsStore.getState().kabuk);

/** Hook dışı yazı seçimi: Classic kapsamında seçim uygulanmaz (iOS `TemaYonetici.yazi`). */
export const simdikiYaziSecimi = (): SkYaziSecimi | null =>
  useFlagsStore.getState().kabuk === 'classic' ? null : useSkTemaDurumu.getState().yaziSecimi;
