/**
 * YASAL UYARI (A-8) — iOS `DisclaimerViewModel` karşılığı. Metin SUNUCUDAN
 * (`GET /app-disclaimer`, Server `disclaimer.config.ts` + `Configuration`
 * geçersiz kılması); ağ düşerse YEDEK, ve yedek Server'ın statik metniyle
 * BAYT BAYT aynıdır (`disclaimer.ayna.json`, `tools/sk-uyanis/ayna.mjs`
 * Server'ın TS kaynağını derleyip değerlendirerek üretir; nöbet eşliği ölçer).
 * PAXG'li Jupiter maddesi dahil — hukuki metne istemcide dokunulmaz.
 * PLATFORM (Blok 473 · onay 117 Y-2): aynada iki varyant — kök `en`/`tr` Apple-only
 * (iOS'ta Google Play yok), `android.{en,tr}.firstLaunch.body` Server `platformaGore` gövdesi (D-2;
 * kalan alanlar Apple yüküyle aynı, `ayna.mjs` denetler).
 * Yedek cihazın platformuna göre seçilir; istek de aynı bilgiyi taşır (`yasalUyariSorgusu`).
 *
 * DİL (iOS ile aynı kural): TR oyuncu için sunucu cevabı yalnız `locale: "tr"`
 * BEYAN ediyorsa kullanılır; etmiyorsa (TR bilmeyen eski sunucu) TR yedek
 * KAZANIR — oyuncu uyumluluk metnini kendi dilinde okur.
 * İLK AÇILIŞ: `hasSeenFirstLaunchDisclaimer` (iOS anahtarıyla aynı ad).
 * POLİTİKA SÜRÜMÜ: damga yoksa sessiz benimseme; büyürse yeniden gösterilir.
 * MODAL AÇIKKEN METİN TAKAS EDİLMEZ (iOS İ-11): gelen veri kapanışta uygulanır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import ayna from './disclaimer.ayna.json';
import { yasalUyariOku } from '../servis/istemci';
import type { YasalUyari } from '../servis/tipler';
import { skDil } from '../../kabuk/dil';

export const GORULDU_ANAHTARI = 'hasSeenFirstLaunchDisclaimer';
export const SURUM_ANAHTARI = 'policy.seenVersion';

type Yedek = { en: YasalUyari; tr: YasalUyari };
const yedekOf = (k: { en: unknown; tr: unknown }): Yedek => ({
  en: { ...(k.en as YasalUyari), locale: 'en', policyVersion: null, policyLastUpdated: null },
  tr: { ...(k.tr as YasalUyari), locale: 'tr', policyVersion: null, policyLastUpdated: null },
});
const govdeyle = (yuk: unknown, body: string) => ({ ...(yuk as YasalUyari), firstLaunch: { ...(yuk as YasalUyari).firstLaunch, body } });
const VARYANT = {
  apple: yedekOf(ayna),
  android: yedekOf({ en: govdeyle(ayna.en, ayna.android.en.firstLaunch.body), tr: govdeyle(ayna.tr, ayna.android.tr.firstLaunch.body) }),
};
const varyant = (): Yedek => (Platform.OS === 'android' ? VARYANT.android : VARYANT.apple);
/** Cihazın platformundaki yedek (erişimde okunur; nesne kimliği platform başına sabit). */
export const YEDEK: Yedek = {
  get en() {
    return varyant().en;
  },
  get tr() {
    return varyant().tr;
  },
};

/** Gösterilecek metin: sunucu (dil beyanıyla) > yedek. Saf. */
export const gosterilecek = (sunucu: YasalUyari | null, dil: 'en' | 'tr'): YasalUyari => {
  if (dil === 'tr') return sunucu?.locale === 'tr' ? sunucu : YEDEK.tr;
  return sunucu ?? YEDEK.en;
};

/** Politika sürümü kararı (iOS `politikaSurumunuDegerlendir`). Saf. */
export const politikaKarari = (gelen: number | null | undefined, gorulen: number): 'yok' | 'benimse' | 'goster' => {
  if (gelen == null) return 'yok';
  if (gorulen === 0) return 'benimse';
  return gelen > gorulen ? 'goster' : 'yok';
};

type Durum = {
  veri: YasalUyari | null;
  bekleyen: YasalUyari | null;
  acik: boolean;
  bekleyenSurum: number | null;
  denetlendi: boolean;
};

export const useYasal = create<Durum>(() => ({ veri: null, bekleyen: null, acik: false, bekleyenSurum: null, denetlendi: false }));

export const yasal = {
  /** İlk açılış denetimi + sunucu metni (bekletmeden: yedekle açılır). */
  yukle: async () => {
    if (!useYasal.getState().denetlendi) {
      let gordu = false;
      try {
        gordu = (await AsyncStorage.getItem(GORULDU_ANAHTARI)) === 'true';
      } catch {}
      useYasal.setState({ denetlendi: true, acik: !gordu || useYasal.getState().acik });
    }
    const r = await yasalUyariOku();
    if (!r.veri?.firstLaunch?.body) return;
    const s = useYasal.getState();
    if (s.acik) useYasal.setState({ bekleyen: r.veri });
    else useYasal.setState({ veri: r.veri });
    let gorulen = 0;
    try {
      gorulen = Number((await AsyncStorage.getItem(SURUM_ANAHTARI)) ?? 0) || 0;
    } catch {}
    const k = politikaKarari(r.veri.policyVersion, gorulen);
    if (k === 'benimse') AsyncStorage.setItem(SURUM_ANAHTARI, String(r.veri.policyVersion)).catch(() => {});
    if (k === 'goster') useYasal.setState({ bekleyenSurum: r.veri.policyVersion ?? null, acik: true });
  },

  /** Tek çıkış: kabul. */
  kabul: () => {
    AsyncStorage.setItem(GORULDU_ANAHTARI, 'true').catch(() => {});
    const s = useYasal.getState();
    if (s.bekleyenSurum != null) AsyncStorage.setItem(SURUM_ANAHTARI, String(s.bekleyenSurum)).catch(() => {});
    useYasal.setState({ acik: false, bekleyenSurum: null, ...(s.bekleyen ? { veri: s.bekleyen, bekleyen: null } : {}) });
  },

  metin: (): YasalUyari => gosterilecek(useYasal.getState().veri, skDil() === 'tr' ? 'tr' : 'en'),

  /** Testler. */
  sifirla: () => useYasal.setState({ veri: null, bekleyen: null, acik: false, bekleyenSurum: null, denetlendi: false }),
};
