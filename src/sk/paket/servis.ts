/**
 * SK PACKS servisi (A-24; iOS `SKPaketServisi`). Ekranın okuduğu tek durum.
 *
 * ═══ İDEMPOTENT AÇILIŞ ═══
 * `openingId` istemcide üretilir ve bir açılış SONUÇLANANA dek (paket+para
 * başına) aynı kalır: ağ düşüp oyuncu yeniden denerse sunucu aynı cevabı
 * verir, ikinci kez ücret almaz. Kesin cevapta (başarı ya da 4xx) kimlik düşer.
 *
 * ═══ BAKİYE ÖNCEDEN (KARAR 55 e) ═══
 * Katalogdan sonra `GET /sk/wallet` okunur: `balances` (gold · H2O · KEYS) +
 * `keysEarnable`. Kart yetmeyen bakiyede OPEN'ı basılmadan kapatır. Okunamazsa
 * (iOS `try?`) bakiye bilinmez, düğme kapatılmaz — sunucu son sözü söyler (409).
 *
 * ═══ HEDİYE PAKETİ (S2-k, KARAR 55 h) ═══
 * Aynı uçtan ve aynı onaydan geçer (`gift: true`; para yok sayılır, sunucu
 * gold yazar). Açıldıktan sonra katalog yeniden okunur (`gift.available` düşer).
 *
 * ═══ HATA = DÜRÜST DURUM ═══
 * Adres yok → OFFLINE · oturum yok → oturum · 404/401 → modül kapalı
 * (`SK_PACKS_ENABLED` kapalı doğar: "Packs are not open on this server yet.")
 * · 409 → hesap/bakiye (gold · H2O · KEYS)/geri alım · 409 PACK_CURRENCY_CLOSED
 * (sunucunun cümlesi) · 409 GIFT_PACK_USED · 400 GIFT_PACK_COSMETIC_ONLY · ağ →
 * ulaşılamadı. Hiçbiri "açıldı" demez; kesin bir sunucu cevabı "ulaşılamadı"
 * diye yazılmaz (o cümle "hiçbir şey düşülmedi" der — yalnız ağ düşüşünde doğru).
 * PACK_CURRENCY_CLOSED ve GIFT_PACK_USED kataloğu bayat sayar → liste yeniden okunur.
 *
 * ═══ İSTEMCİ ═══
 * Depo enjekte istemciyle kurulur (`paketDeposuKur`); uygulama `apiClient`i
 * verir. Çağrılar `UCLAR` tablosundan yapılır: yol↔Server sözleşmesi
 * `__tests__/serverSozlesmesi.test.ts`te bu tabloyla ölçülür.
 * ⚠ Merkezi REST nöbeti (`src/services/__contract__`) yalnız
 *   `<x>Client.get('/literal')` biçimini tarar; değişken yol "çözülemedi"
 *   sayılıp nöbeti kırar. Bu yüzden `apiClient.request` kullanılır (A-9
 *   `sk-terminal` emsali) ve sözleşme bu klasörün kendi testinde ölçülür.
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import { API_URL } from '@env';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import {
  UCLAR,
  acCevabiCoz,
  acilisCoz,
  cuzdanCoz,
  geriSatCevabiCoz,
  geriSatYolu,
  hataKesin,
  hataSinifla,
  katalogBayat,
  listeCoz,
  paketCoz,
  type Paket,
  type PaketAcilisi,
  type PaketBakiyesi,
  type PaketCuzdani,
  type PaketGeriSatCevabi,
  type PaketHatasi,
  type PaketParasi,
  type IstemciHatasi,
} from './sozlesme';

// ── İstemci ──────────────────────────────────────────────────────────────

export type Yontem = 'GET' | 'POST';
export type IstemciCevabi = { data?: unknown; error?: IstemciHatasi };
export type PaketIstemcisi = (yol: string, yontem: Yontem, govde?: unknown) => Promise<IstemciCevabi>;

/**
 * `apiClient` (taban `API_URL`, Bearer Firebase ID token, `Accept-Language`).
 * Taban adres yokken `new URL()` fırlatır (A-10 bulgusu): o da "ulaşılamadı".
 */
export const apiIstemcisi: PaketIstemcisi = async (yol, yontem, govde) => {
  try {
    return await apiClient.request<unknown>(yol, yontem, govde);
  } catch {
    return { error: { status: undefined } };
  }
};

/** Açılış kimliği: sunucu `^[A-Za-z0-9_-]{8,64}$`, oyuncu başına tekil. Güvenlik anahtarı değil. */
export const acilisKimligiUret = (): string =>
  `rn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;

// ── Durum ────────────────────────────────────────────────────────────────

export type PaketDurumu =
  | { tur: 'bilinmiyor' }
  | { tur: 'yukleniyor' }
  | { tur: 'offline' } // derlemede API adresi yok
  | { tur: 'oturumYok' } // Firebase oturumu yok
  | { tur: 'kapali'; hata: PaketHatasi }
  | { tur: 'hazir' };

export type Sonuc<T> = { tamam: true; deger: T } | { tamam: false; hata: PaketHatasi };

export type PaketServisi = {
  durum: PaketDurumu;
  paketler: Paket[];
  acilislar: PaketAcilisi[];
  /** Son bilinen sunucu bakiyesi (`/sk/wallet`, açılış ya da geri alım cevabından). */
  bakiye: PaketBakiyesi | undefined;
  /** `/sk/wallet` `keysEarnable` (KARAR 55 c) — KEYS kaynak satırının hâli; `undefined` = okunamadı. */
  keysEarnable: boolean | undefined;
  yukle(): Promise<void>;
  /** Bakiye OPEN'dan ÖNCE bilinsin (iOS `cuzdaniYukle`, `try?`). */
  cuzdaniYukle(): Promise<void>;
  /** Kataloğu durumu bozmadan yeniden okur (iOS `katalogYenile`). */
  katalogYenile(): Promise<void>;
  defteriYukle(): Promise<void>;
  /**
   * HARCAMA UCU — yalnız onay diyaloğunun "Aç" gövdesinden çağrılır. Hediye
   * paketi de AYNI uçtan (`hediye: true`; ücretsiz ama tek seferlik).
   */
  paketAc(paket: Paket, para: PaketParasi, hediye?: boolean): Promise<Sonuc<PaketAcilisi>>;
  geriSat(acilis: PaketAcilisi): Promise<Sonuc<PaketGeriSatCevabi>>;
  /** Testler / çıkış: depo başa döner (bekleyen kimlikler de). */
  sifirla(): void;
};

export type PaketOrtami = {
  istemci: PaketIstemcisi;
  adresVar: () => boolean;
  oturumVar: () => boolean;
  kimlikUret: () => string;
};

const ULASILAMADI: PaketHatasi = { tur: 'ulasilamadi' };

export const paketDeposuKur = (ortam: PaketOrtami): StoreApi<PaketServisi> => {
  /** Sonuçlanmamış açılışın kimliği — paket+para başına bir tane. */
  let bekleyenKimlik: Record<string, string> = {};

  const istek = async <T>(
    yol: string,
    yontem: Yontem,
    govde: unknown,
    coz: (v: unknown) => T | undefined,
  ): Promise<Sonuc<T>> => {
    const c = await ortam.istemci(yol, yontem, govde);
    if (c.error) return { tamam: false, hata: c.error.status === undefined ? ULASILAMADI : hataSinifla(c.error) };
    const deger = coz(c.data);
    // Gövde sözleşmeye uymuyorsa sessizce "boş" sayılmaz: ulaşılamadı (iOS decode hatası).
    return deger === undefined ? { tamam: false, hata: ULASILAMADI } : { tamam: true, deger };
  };

  const ilk = (): Pick<PaketServisi, 'durum' | 'paketler' | 'acilislar' | 'bakiye' | 'keysEarnable'> => ({
    durum: { tur: 'bilinmiyor' },
    paketler: [],
    acilislar: [],
    bakiye: undefined,
    keysEarnable: undefined,
  });

  return createStore<PaketServisi>()((set, get) => ({
    ...ilk(),

    async yukle() {
      if (get().durum.tur === 'yukleniyor') return;
      if (!ortam.adresVar()) return set({ durum: { tur: 'offline' } });
      if (!ortam.oturumVar()) return set({ durum: { tur: 'oturumYok' } });
      set({ durum: { tur: 'yukleniyor' } });
      const s = await istek(UCLAR.liste.yol, UCLAR.liste.yontem, undefined, v => listeCoz(v, paketCoz));
      if (!s.tamam) return set({ durum: { tur: 'kapali', hata: s.hata } });
      set({ paketler: s.deger, durum: { tur: 'hazir' } });
      await get().cuzdaniYukle();
      await get().defteriYukle();
    },

    async cuzdaniYukle() {
      // iOS `try?` BİLEREK: cüzdan okunamazsa bakiye bilinmez ("—"), düğme
      // kapatılmaz — sunucu yine son sözü söyler (409).
      let c: Sonuc<PaketCuzdani> | undefined;
      try {
        c = await istek(UCLAR.cuzdan.yol, UCLAR.cuzdan.yontem, undefined, cuzdanCoz);
      } catch {
        c = undefined;
      }
      if (!c?.tamam) return;
      const { balances, keysEarnable } = c.deger;
      set({
        ...(balances ? { bakiye: balances } : {}),
        ...(keysEarnable !== undefined ? { keysEarnable } : {}),
      });
    },

    async katalogYenile() {
      if (get().durum.tur !== 'hazir') return;
      const s = await istek(UCLAR.liste.yol, UCLAR.liste.yontem, undefined, v => listeCoz(v, paketCoz));
      if (s.tamam) set({ paketler: s.deger });
      await get().cuzdaniYukle();
    },

    async defteriYukle() {
      if (get().durum.tur !== 'hazir') return;
      // iOS `try?`: defter okunamazsa eldeki liste kalır, ekran düşmez.
      const s = await istek(UCLAR.defter.yol, UCLAR.defter.yontem, undefined, v => listeCoz(v, acilisCoz));
      if (s.tamam) set({ acilislar: s.deger });
    },

    async paketAc(paket, para, hediye = false) {
      const anahtar = hediye ? `${paket.id}|gift` : `${paket.id}|${para}`;
      const openingId = bekleyenKimlik[anahtar] ?? ortam.kimlikUret();
      bekleyenKimlik[anahtar] = openingId;
      // Server `paketAcSchema`: hediyede `gift: true`, para yok sayılır (gold diye kaydedilir).
      const govde = hediye
        ? { openingId, packId: paket.id, currency: 'gold', gift: true }
        : { openingId, packId: paket.id, currency: para };
      const s = await istek(UCLAR.ac.yol, UCLAR.ac.yontem, govde, acCevabiCoz);
      if (!s.tamam) {
        if (hataKesin(s.hata)) delete bekleyenKimlik[anahtar];
        if (katalogBayat(s.hata)) await get().katalogYenile();
        return s;
      }
      delete bekleyenKimlik[anahtar];
      const { opening, balances } = s.deger;
      set(d => ({
        ...(balances ? { bakiye: balances } : {}),
        acilislar: [opening, ...d.acilislar.filter(a => a.id !== opening.id)],
      }));
      // `gift.available` artık false — sandığın açılışını bekletmeden (iOS `Task { katalogYenile }`).
      if (hediye) get().katalogYenile().catch(() => undefined);
      return { tamam: true, deger: opening };
    },

    async geriSat(acilis) {
      const s = await istek(geriSatYolu(acilis.id), UCLAR.geriSat.yontem, {}, geriSatCevabiCoz);
      if (!s.tamam) return s;
      if (s.deger.balances) set({ bakiye: s.deger.balances });
      await get().defteriYukle();
      return s;
    },

    sifirla() {
      bekleyenKimlik = {};
      set(ilk());
    },
  }));
};

/** Uygulamanın deposu (iOS `SKPaketServisi.ortak`). */
export const paketDeposu = paketDeposuKur({
  istemci: apiIstemcisi,
  adresVar: () => String(API_URL ?? '').trim().replace(/^['"]|['"]$/g, '').length > 0,
  oturumVar: () => !!useAuthStore.getState().user,
  kimlikUret: acilisKimligiUret,
});
