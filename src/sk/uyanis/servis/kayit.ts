/**
 * Uyanışın KAYDI (A-8) — iOS `SKUyanisKapisi` + `SKUyanisKaydi` +
 * `SKUyanisHesapKaydi` + `SKUyanisProbu` tek dosyada: kapıyı açan koşul ile
 * kapatan kayıt ayrı yerlerde yaşarsa bir gün ayrışırlar.
 *
 * KAPI (h.52): hesap başına — sunucu `GET /sk/onboarding` (önbellek, uid'e bağlı,
 * tavan 2 sn); sunucu cevap vermezse cihaz işareti `sk_uyanis`.
 * ÇIKIŞ (h.46a): kabuk sorusu cevaplıysa seçim korunur; cevapsızsa uyanış
 * BAŞLARKEN `sk` yazılır (yarıda kesilirse Classic'te açılmasın).
 * VARIŞ: SK'de Fun › Terminal (pil Fun'a alınır), Classic'te Classic'in Terminal'i.
 *
 * ⚠ YAZMA YALNIZ SUNUCU CEVAP VERDİYSE: önbellek `bilinmiyor` iken vuruş ve
 *   bitiş sunucuya yazılmaz (iOS ile aynı). `YAYINDA = false` iken sorgu da
 *   atılmaz ⇒ bugün sunucuya HİÇ yazılmaz; cihaz işareti yazılır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from './istemci';
import { CIHAZ_ANAHTARI, YAYINDA, cikis, hesapDurumu, kapiAcik, varis, type HesapDurumu, type UyanisVaris } from '../cekirdek/kapi';
import { vurusMu, type SkVurus } from '../cekirdek/vuruslar';
import { SkKabukKarti } from '../../kabuk/SkYeniKabukKarti';
import { useFlagsStore } from '../../../store/flagsStore';
import { useSkDurum } from '../../kabuk/durum';

export const TAVAN_MS = 2_000;

let onbellek: { uid: string; durum: HesapDurumu } | null = null;

// ── Probe (yalnız geliştirme) ────────────────────────────────────────────────
/**
 * iOS `-skBeat <vuruş>` karşılığı. RN'de başlatma argümanı yok: yalnız
 * `__DEV__`te `uyanisProbu.ac(vurus)` çağrılır (dev menüsü/karne betiği).
 * Probe kapıyı süreç başına BİR KEZ açar ve kalıcı seçim YAZMAZ. Release'te
 * kapı probe'u hiç görmez.
 */
let probe: SkVurus | null = null;
let probeTuketildi = false;
export const uyanisProbu = {
  ac: (v: string) => {
    if (typeof __DEV__ !== 'undefined' && __DEV__ && vurusMu(v)) probe = v;
  },
  baslangic: (): SkVurus | null => (probeTuketildi ? null : probe),
  sifirla: () => {
    probe = null;
    probeTuketildi = false;
  },
};

// ── Hesap kaydı ─────────────────────────────────────────────────────────────
export const hesapKaydi = {
  durum: (): HesapDurumu => {
    const u = api.uid();
    return onbellek && u && onbellek.uid === u ? onbellek.durum : 'bilinmiyor';
  },

  /** Açılışta. Cevap kapıyı değiştiremiyorsa (yayında değil) ağa çıkmaz. */
  yukle: async (sorguGerekli = YAYINDA): Promise<void> => {
    const u = api.uid();
    if (!sorguGerekli || !u) {
      onbellek = null;
      return;
    }
    const zaman = new Promise<undefined>(c => setTimeout(() => c(undefined), TAVAN_MS));
    const cevap = await Promise.race([api.onboardingOku().then(r => r.veri), zaman]);
    onbellek = { uid: u, durum: hesapDurumu(cevap) };
  },

  /** Her vuruşa girişte; sunucu monotondur. */
  vurusYaz: (v: SkVurus) => {
    const d = hesapKaydi.durum();
    if (d === 'bilinmiyor') return;
    if (d === 'yok' && onbellek) onbellek = { ...onbellek, durum: 'basladi' };
    api.vurusGonder(v);
  },

  tamamlaYaz: () => {
    if (hesapKaydi.durum() === 'bilinmiyor' || !onbellek) return;
    onbellek = { ...onbellek, durum: 'bitti' };
    api.tamamlaGonder();
  },

  /** Testler. */
  onbellekKur: (o: { uid: string; durum: HesapDurumu } | null) => {
    onbellek = o;
  },
};

// ── Kapı ────────────────────────────────────────────────────────────────────
export const cihazBitti = async (): Promise<boolean> => {
  try {
    return (await AsyncStorage.getItem(CIHAZ_ANAHTARI)) === 'true';
  } catch {
    return false;
  }
};

export const uyanisKapisiAcik = async (): Promise<boolean> =>
  kapiAcik({
    probe: uyanisProbu.baslangic() != null,
    yayinda: YAYINDA,
    hesap: hesapKaydi.durum(),
    cihazBitti: await cihazBitti(),
  });

// ── Başlangıç ve çıkış ──────────────────────────────────────────────────────
export const uyanisKaydi = {
  /** Kök kurulurken. Döner: oyuncu kabuk sorusunu BAŞLAMADAN önce cevaplamış mıydı. */
  basla: async (): Promise<boolean> => {
    const yanitliydi = await SkKabukKarti.yanitlandi();
    if (!yanitliydi && uyanisProbu.baslangic() == null) await SkKabukKarti.yanitla('sk');
    return yanitliydi;
  },

  /** "Open the terminal" — uyanışın TEK çıkışı. Sıra: bitiş kaydı → kabuk → varış. */
  tamamla: (basladigindaYanitliydi: boolean): UyanisVaris => {
    AsyncStorage.setItem(CIHAZ_ANAHTARI, 'true').catch(() => {});
    hesapKaydi.tamamlaYaz();
    const c = cikis(basladigindaYanitliydi);
    if (c === 'skTerminal') SkKabukKarti.yanitla('sk');
    const v = varis(c, c === 'secimiKoru' && useFlagsStore.getState().kabuk === 'classic');
    if (v === 'skFunTerminal') {
      const d = useSkDurum.getState();
      d.pilSec('terminal', 'fun');
      d.dunyaSec('terminal');
    }
    probeTuketildi = true;
    return v;
  },
};
