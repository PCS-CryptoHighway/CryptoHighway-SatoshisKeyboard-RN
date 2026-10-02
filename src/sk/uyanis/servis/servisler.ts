/**
 * Uyanış servislerinin DURUMU (A-8) — iOS `SKStrikeServisi.ortak` ·
 * `SKCuzdanServisi.ortak` · `SKArcadeServisi.ortak` · `SKUyanisGoldDeposu.ortak`
 * tek depoda. Yaprak yalnız okuduğu alana abonedir (zustand seçici).
 *
 * SERVİS VAR MI (iOS ile aynı üç şart): adres (`API_URL`) · Firebase oturumu ·
 * kimlikli kapı ucu 200. `/sk/bootstrap` DEĞİL: bayrak kullanıcı bazlıdır
 * (`allowUserIds`). `null` = henüz sorulmadı · `false` = kapalı (tuş NEDENİNİ
 * söyler) · `true` = açık.
 *
 * DÜRÜST BOŞ: gold okunamazsa `gold === null` ⇒ sayaç ÇİZİLMEZ; "0" uydurulmaz.
 */
import { create } from 'zustand';
import { getAuth, GoogleAuthProvider, linkWithCredential, linkWithPopup, OAuthProvider } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as api from './istemci';
import type { CuzdanDurumu, CuzdanSaglayici } from './tipler';
import { cuzdanHatasi, type CuzdanHatasi } from '../cekirdek/kurallar';

type Depo = {
  strikeAcik: boolean | null;
  cuzdanAcik: boolean | null;
  cuzdan: CuzdanDurumu | null;
  arcadeAcik: boolean | null;
  gold: number | null;
  /** Son artış (uçan gold'un yazısı); sayaca inince `null`. */
  ucan: number | null;
};

export const useUyanisServis = create<Depo>(() => ({
  strikeAcik: null,
  cuzdanAcik: null,
  cuzdan: null,
  arcadeAcik: null,
  gold: null,
  ucan: null,
}));

const ayarla = (p: Partial<Depo>) => useUyanisServis.setState(p);
const hazirMi = () => api.adresVar() && api.oturumVar();

let soruluyor = { strike: false, cuzdan: false, arcade: false };

export const servisler = {
  /** Uyanış saati başlarken bir kez (iOS `saatiBaslat`). Adres/oturum yoksa ağa çıkmaz. */
  yukle: () => {
    servisler.strikeYukle();
    servisler.cuzdanYukle();
    servisler.arcadeYukle();
    servisler.goldYukle();
  },

  strikeYukle: async () => {
    if (useUyanisServis.getState().strikeAcik != null || soruluyor.strike) return;
    if (!hazirMi()) return ayarla({ strikeAcik: false });
    soruluyor.strike = true;
    // Kapı okunamazsa (404 bayrak · ağ) servis kapalıdır ve tuş bunu SÖYLER.
    const r = await api.onboardingOku();
    soruluyor.strike = false;
    ayarla({ strikeAcik: !r.hata });
  },

  cuzdanYukle: async () => {
    if (useUyanisServis.getState().cuzdanAcik != null || soruluyor.cuzdan) return;
    if (!hazirMi()) return ayarla({ cuzdanAcik: false });
    soruluyor.cuzdan = true;
    const r = await api.cuzdanOku();
    soruluyor.cuzdan = false;
    ayarla({ cuzdanAcik: !r.hata, cuzdan: r.veri ?? null });
  },

  arcadeYukle: async () => {
    if (useUyanisServis.getState().arcadeAcik != null || soruluyor.arcade) return;
    if (!hazirMi()) return ayarla({ arcadeAcik: false });
    soruluyor.arcade = true;
    const r = await api.arcadeTur();
    soruluyor.arcade = false;
    ayarla({ arcadeAcik: !r.hata });
  },

  /** Bakiye SUNUCUDAN yeniden okunur; artış uçan gold olur. */
  goldYukle: async () => {
    if (!hazirMi()) return;
    const r = await api.goldOku();
    if (r.hata) return; // sessiz: bilmediğini söylemek uydurmaktan iyidir
    const eski = useUyanisServis.getState().gold;
    const yeni = r.veri;
    ayarla({ gold: yeni, ...(eski != null && yeni > eski ? { ucan: yeni - eski } : {}) });
  },

  ucusBitti: () => ayarla({ ucan: null }),

  /**
   * Server `sk:wallet` DÜRTÜSÜ (`sk-cuzdan/cuzdan.socket.ts`): olay bakiye
   * taşımaz; istemci `GET /sk/wallet`i ve gold'u YENİDEN okur. RN WS mesaj
   * setine (`providers/WebSocketProvider/mesajSeti.ts`, A-2) tip eklendiğinde
   * tüketici bu tek çağrıdır.
   */
  cuzdanTazele: async () => {
    if (!hazirMi()) return;
    const r = await api.cuzdanOku();
    if (r.veri) ayarla({ cuzdanAcik: true, cuzdan: r.veri });
    servisler.goldYukle();
  },

  cuzdanBagliMi: () => useUyanisServis.getState().cuzdan?.connected === true,

  /** "Not now" — en iyi çaba, bilerek sessiz (sayıyı sunucu tutar). */
  cuzdanErtele: () => {
    if (useUyanisServis.getState().cuzdanAcik !== true) return;
    api.cuzdanErtele().then(r => {
      if (r.veri) ayarla({ cuzdan: r.veri });
    });
  },

  /**
   * Anonim Firebase oturumuna Apple/Google kimliği bağlar (uid KORUNUR),
   * sonra sunucuya yazdırır (token zorla tazelenir: sunucu yeni sağlayıcıyı
   * `firebase.identities`te arar). Hiçbir hata "bağlandı" demez.
   */
  cuzdanBagla: async (s: CuzdanSaglayici): Promise<{ hata?: CuzdanHatasi }> => {
    const user = getAuth().currentUser;
    if (!user) return { hata: 'modulKapali' };
    try {
      if (s === 'GOOGLE') {
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const sonuc = await GoogleSignin.signIn();
        if (sonuc.type === 'cancelled' || !sonuc.data?.idToken) return { hata: 'iptal' };
        await linkWithCredential(user, GoogleAuthProvider.credential(sonuc.data.idToken));
      } else {
        const p = new OAuthProvider('apple.com');
        p.addScope('email');
        p.addScope('name');
        await linkWithPopup(user, p);
      }
    } catch (e) {
      return { hata: cuzdanHatasi(e) };
    }
    try {
      await getAuth().currentUser?.getIdToken(true);
    } catch {}
    const r = await api.cuzdanBagla(s);
    if (r.hata) return { hata: cuzdanHatasi(r.hata) };
    ayarla({ cuzdan: r.veri });
    // KARAR 36 (Server `sk-cuzdan-paket`): bağlama paket + kit + trial'ı AYNI
    // anda yazar; `/sk/wallet` yeniden okunur ki `connected`/`starterPack`
    // sunucunun son hâli olsun. Okunamazsa bağlama cevabı kalır (uydurma yok).
    const taze = await api.cuzdanOku();
    if (taze.veri) ayarla({ cuzdanAcik: true, cuzdan: taze.veri });
    return {};
  },

  /** Testler. */
  sifirla: () => {
    soruluyor = { strike: false, cuzdan: false, arcade: false };
    ayarla({ strikeAcik: null, cuzdanAcik: null, cuzdan: null, arcadeAcik: null, gold: null, ucan: null });
  },
};
