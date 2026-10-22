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
 * KAYIT ≠ KAPI (Blok 246, iOS Blok 245 ile aynı kural; IOS-RN-TRIAL-MIMARI-NOTU §5):
 *   oturum (uid) varsa vuruş (`POST /sk/onboarding/beat`) ve bitiş
 *   (`POST /sk/onboarding/complete`) `YAYINDA`dan BAĞIMSIZ yazılır — Server
 *   denemeyi `completedAt` dolunca başlatır (D6) ve `complete` önce bir beat
 *   satırı ister. Server monoton (beat geri düşmez) ve `complete` idempotenttir.
 *   Kapının kararı (`kapiAcik`, `YAYINDA`, önbellek anlamı) DEĞİŞMEDİ: önbellek
 *   `bilinmiyor` iken yazım önbelleğe dokunmaz, yalnız istek gider.
 *   _(Önceki hâl, 9a504742'ye kadar: "yazma yalnız sunucu cevap verdiyse";
 *   `YAYINDA = false` iken sorgu atılmadığından sunucuya hiç yazılmıyordu.)_
 * AÇILIŞ GARANTİSİ (`bitisiGarantile`, web `ensureOnboardingCompleted` eşi):
 *   oturum ∧ cihaz işareti `sk_uyanis` ⇒ `GET /sk/onboarding`; `completed:false`
 *   ⇒ son vuruş `arcade-result` (beklenir) + tek `complete` (T2b, web 247 sırası).
 *   Hesap başına süreçte bir kez; kapıyı etkilemez.
 * PROBE YALITIMI (T2b, iOS 245): probe açıkken hiçbir kayıt yazılmaz.
 * BİTİREN HESAP (K7, KARAR 16): `tamamla` uid'i `sk_uyanis_uid`ye yazar; garanti yalnız
 *   şimdiki uid = saklı uid iken koşar (eski kurulum: uid yok → koşmaz).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from './istemci';
import { CIHAZ_ANAHTARI, YAYINDA, cikis, hesapDurumu, kapiAcik, varis, type HesapDurumu, type UyanisVaris } from '../cekirdek/kapi';
import { vurusMu, type SkVurus } from '../cekirdek/vuruslar';
import { SkKabukKarti } from '../../kabuk/SkYeniKabukKarti';
import { useFlagsStore } from '../../../store/flagsStore';
import { useSkDurum } from '../../kabuk/durum';

export const TAVAN_MS = 2_000;

/**
 * Uyanışı bu cihazda BİTİREN hesabın uid'i (K7, KARAR 16 · Server D6). Kapı eski
 * `CIHAZ_ANAHTARI` (`sk_uyanis`) ile aynen karar verir; bu anahtar yalnız açılış
 * garantisinin kime yazacağını söyler: cihaz geneli işaret, uyanışı hiç oynamamış
 * ikinci bir hesaba bitiş yazdırmasın.
 */
export const CIHAZ_UID_ANAHTARI = 'sk_uyanis_uid';

let onbellek: { uid: string; durum: HesapDurumu } | null = null;

/** Yalnız geliştirmede: kaydın ağa çıktığı an (görünmez dilimin kanıt satırı). */
const gunluk = (s: string) => {
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.log(`[skUyanis] kayit: ${s}`);
};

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
/**
 * Kayıt yazılır mı (iOS 245 `SKUyanisKayitKurali.yazilir`): oturum var VE probe
 * değil. Probe bir YALITIMDIR — oturum kalmış olsa da sunucuya atlanmış vuruş
 * ya da bitiş yazmaz (T2b). `YAYINDA` girdisi YOK.
 */
const yazilir = (): boolean => api.uid() != null && uyanisProbu.baslangic() == null;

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

  /** Her vuruşa girişte; sunucu monotondur. Yazma koşulu oturum ∧ probe değil (kapı değil). */
  vurusYaz: (v: SkVurus) => {
    if (!yazilir()) return;
    const d = hesapKaydi.durum();
    if (d === 'yok' && onbellek) onbellek = { ...onbellek, durum: 'basladi' };
    gunluk(`beat ${v}`);
    api.vurusGonder(v);
  },

  /** Bitiş; `complete` idempotent. Önbellek yalnız biliniyorsa `bitti` olur. */
  tamamlaYaz: () => {
    if (!yazilir()) return;
    if (hesapKaydi.durum() !== 'bilinmiyor' && onbellek) onbellek = { ...onbellek, durum: 'bitti' };
    gunluk('complete');
    api.tamamlaGonder();
  },

  /** Testler. */
  onbellekKur: (o: { uid: string; durum: HesapDurumu } | null) => {
    onbellek = o;
  },
};

// ── Açılış garantisi ─────────────────────────────────────────────────────────
let garantiUid: string | null = null;

/** Uyanışın son vuruşu (web 247 `LAST_BEAT`); garanti complete'ten önce yazar. */
export const SON_VURUS: SkVurus = 'arcade-result';

/**
 * Açılışta (`acilisKaydi`): bu cihaz uyanışı bitirdi ama sunucu bitmedi diyorsa
 * (bitiş kaybolmuş, iOS h.52) bitişi BİR KEZ yeniden yollar. `YAYINDA`dan
 * bağımsız; kapıyı etkilemez. Okunamadı ≠ bitmedi: hata ⇒ yazılmaz. Okuma
 * sürerken oturum değiştiyse öteki hesaba yazılmaz. Döner: complete gitti mi.
 */
export const bitisiGarantile = async (): Promise<boolean> => {
  const u = api.uid();
  if (!u || garantiUid === u) return false;
  if (uyanisProbu.baslangic() != null) return false;
  if (!(await cihazBitti())) return false;
  // K7: yalnız uyanışı bu cihazda bitiren hesap. Eski kurulum (işaret var, uid yok) → koşmaz.
  if ((await cihazBitirenUid()) !== u) return false;
  garantiUid = u;
  const r = await api.onboardingOku();
  if (api.uid() !== u || r.hata || r.veri?.completed !== false) return false;
  // T2b (web 247 sırası): bu yamadan önce bitiren hesabın beat satırı yok →
  // complete 409 ONBOARDING_NOT_STARTED. Son vuruş önce yazılır ve BEKLENİR;
  // Server monoton (daha ileri bir beat varsa korunur). Cevabı okunmaz: düştüyse
  // complete de aynı biçimde düşer ve bir sonraki açılışta yeniden denenir.
  gunluk(`beat ${SON_VURUS} (açılış garantisi)`);
  await api.vurusGonder(SON_VURUS);
  if (api.uid() !== u) return false;
  gunluk('complete (açılış garantisi)');
  await api.tamamlaGonder();
  return true;
};

/** Testler. */
export const bitisGarantisiSifirla = () => {
  garantiUid = null;
};

/**
 * Uygulama açılışı (App.tsx, auth hazır olunca) — iOS `AppCoordinator
 * .startPrefetchingData` eşi: kapının hesap kaydı (yayında değilse ağa çıkmaz)
 * + bitiş garantisi.
 */
export const acilisKaydi = async (): Promise<void> => {
  await Promise.all([hesapKaydi.yukle(), bitisiGarantile()]);
};

// ── Kapı ────────────────────────────────────────────────────────────────────
export const cihazBitti = async (): Promise<boolean> => {
  try {
    return (await AsyncStorage.getItem(CIHAZ_ANAHTARI)) === 'true';
  } catch {
    return false;
  }
};

/** Uyanışı bu cihazda bitiren uid; yoksa (eski kurulum / okunamadı) null. */
export const cihazBitirenUid = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(CIHAZ_UID_ANAHTARI);
  } catch {
    return null;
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
    // K7: bitiren hesap (oturum ∧ probe değil — probe kayıt yazmaz, garantiyi de doğurmaz).
    const bitiren = api.uid();
    if (bitiren && yazilir()) AsyncStorage.setItem(CIHAZ_UID_ANAHTARI, bitiren).catch(() => {});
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
