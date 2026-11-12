/**
 * CANLI FİYAT DEPOSU — tek kaynak `market:price_update` (Server WS) (A-2)
 *
 * 1.3 her sembol için Binance'e AYRI bir soket açıyordu (`@miniTicker`), yani
 * oyuncunun gördüğü fiyat ile sunucunun işlem yaptığı fiyat iki ayrı kaynaktı.
 * Artık tek kaynak sunucudur (binance.service ~500 ms'de bir yayınlar).
 *
 * KARE BAŞINA TEK COMMIT: gelen mesaj tampona yazılır, bir sonraki karede
 * (requestAnimationFrame) değişen her sembolün dinleyicisi BİR KEZ çağrılır.
 * Aynı karede iki mesaj gelirse ikincisi birincisini ezer; ekran yalnız son
 * değeri çizer.
 *
 * TAZELİK (iOS `SKBeslemeTazeligi` birebir): son mesajdan bu yana 15 sn
 * geçtiyse o sembol OFFLINE; denetim 2 sn'de bir. OFFLINE'da sayı YOKTUR
 * (`fiyat: null`) — eski bir sayı canlı gibi durmaz. Soket kapanınca her
 * sembol anında OFFLINE. SIM/replay yok (plan §0.3 "Her şey gerçek").
 */
import { tabanSembol } from './sembol';

export const BAYATLIK_MS = 15_000;
export const DENETIM_MS = 2_000;

export type FiyatDurumu = 'BEKLIYOR' | 'LIVE' | 'OFFLINE';

export type FiyatAni = {
  sembol: string;
  fiyat: number | null;
  /** Son mesajın geldiği an (ms). */
  zaman: number | null;
  durum: FiyatDurumu;
};

type Baglanti = 'bilinmiyor' | 'acik' | 'kapali';

export type DepoBagimliliklari = {
  simdi: () => number;
  kareIste: (fn: () => void) => void;
  aralikKur: (fn: () => void, ms: number) => unknown;
  aralikSil: (t: unknown) => void;
};

export type FiyatDeposu = ReturnType<typeof fiyatDeposuKur>;

export function fiyatDeposuKur(b: DepoBagimliliklari) {
  const son = new Map<string, { fiyat: number; zaman: number }>();
  const tampon = new Map<string, number>();
  const dinleyiciler = new Map<string, Set<(a: FiyatAni) => void>>();
  const sonDurum = new Map<string, FiyatDurumu>();
  /** Akış nabzı (X135): HERHANGİ bir sembolden son mesajın anı (terminal LAST TRADE ↔ OFFLINE ayrımı). */
  let sonMesaj: number | null = null;
  let baglanti: Baglanti = 'bilinmiyor';
  let acilisAni = 0;
  let kareBekliyor = false;
  let denetim: unknown = null;

  const durumHesapla = (s: string, simdi: number): FiyatDurumu => {
    if (baglanti === 'bilinmiyor') return son.has(s) ? 'OFFLINE' : 'BEKLIYOR';
    if (baglanti === 'kapali') return 'OFFLINE';
    const kayit = son.get(s);
    if (kayit) return simdi - kayit.zaman > BAYATLIK_MS ? 'OFFLINE' : 'LIVE';
    // Bağlıyız ama bu sembol hiç gelmedi: sunucu yayınlamıyorsa (kapsam dışı
    // coin) 15 sn sonra dürüstçe OFFLINE.
    return simdi - acilisAni > BAYATLIK_MS ? 'OFFLINE' : 'BEKLIYOR';
  };

  const oku = (sembol?: string | null): FiyatAni => {
    const s = tabanSembol(sembol) ?? '';
    const durum = durumHesapla(s, b.simdi());
    const kayit = son.get(s);
    return {
      sembol: s,
      fiyat: durum === 'LIVE' && kayit ? kayit.fiyat : null,
      zaman: kayit?.zaman ?? null,
      durum,
    };
  };

  const bildir = (s: string) => {
    const set = dinleyiciler.get(s);
    if (!set || set.size === 0) return;
    const ani = oku(s);
    sonDurum.set(s, ani.durum);
    set.forEach(fn => fn(ani));
  };

  const hepsiniBildirDurumDegistiyse = () => {
    dinleyiciler.forEach((_set, s) => {
      if (durumHesapla(s, b.simdi()) !== sonDurum.get(s)) bildir(s);
    });
  };

  const kareyiIsle = () => {
    kareBekliyor = false;
    if (tampon.size === 0) return;
    const simdi = b.simdi();
    sonMesaj = simdi;
    const degisen: string[] = [];
    tampon.forEach((fiyat, s) => {
      son.set(s, { fiyat, zaman: simdi });
      degisen.push(s);
    });
    tampon.clear();
    degisen.forEach(bildir);
  };

  const denetimiAyarla = () => {
    const gerekli = dinleyiciler.size > 0;
    if (gerekli && denetim === null) {
      denetim = b.aralikKur(hepsiniBildirDurumDegistiyse, DENETIM_MS);
    } else if (!gerekli && denetim !== null) {
      b.aralikSil(denetim);
      denetim = null;
    }
  };

  return {
    oku,

    /** Herhangi bir sembolden son fiyat mesajının anı (`null` = hiç). Sunucu 500 ms'lik flush'ta yalnız işlem olan
     * sembolleri yollar; BTC saniyede defalarca akar ⇒ bu an eskirse sunucunun akışı susmuştur. */
    sonMesajAni: (): number | null => sonMesaj,

    /** `market:price_update` gövdesi. Şekil çalışma anında denetlenir. */
    fiyatlariAl(govde: unknown): number {
      const fiyatlar = (govde as { prices?: unknown } | null)?.prices;
      if (!fiyatlar || typeof fiyatlar !== 'object') return 0;
      let kabul = 0;
      for (const [anahtar, deger] of Object.entries(fiyatlar as Record<string, unknown>)) {
        const s = tabanSembol(anahtar);
        const f = typeof deger === 'string' ? Number(deger) : deger;
        if (!s || typeof f !== 'number' || !Number.isFinite(f) || f <= 0) continue;
        tampon.set(s, f);
        kabul += 1;
      }
      if (kabul > 0 && !kareBekliyor) {
        kareBekliyor = true;
        b.kareIste(kareyiIsle);
      }
      return kabul;
    },

    baglantiDegisti(acik: boolean) {
      const yeni: Baglanti = acik ? 'acik' : 'kapali';
      if (yeni === baglanti) return;
      baglanti = yeni;
      if (acik) acilisAni = b.simdi();
      hepsiniBildirDurumDegistiyse();
    },

    /** Denetimi elle koşturur (testler ve AppState dönüşü). */
    denetle: hepsiniBildirDurumDegistiyse,

    abone(sembol: string | null | undefined, fn: (a: FiyatAni) => void): () => void {
      const s = tabanSembol(sembol);
      if (!s) return () => {};
      let set = dinleyiciler.get(s);
      if (!set) {
        set = new Set();
        dinleyiciler.set(s, set);
      }
      set.add(fn);
      denetimiAyarla();
      return () => {
        const mevcut = dinleyiciler.get(s);
        mevcut?.delete(fn);
        if (mevcut && mevcut.size === 0) {
          dinleyiciler.delete(s);
          sonDurum.delete(s);
        }
        denetimiAyarla();
      };
    },
  };
}

const kareIste =
  typeof requestAnimationFrame === 'function'
    ? (fn: () => void) => {
        requestAnimationFrame(() => fn());
      }
    : (fn: () => void) => {
        setTimeout(fn, 16);
      };

/** Uygulamanın tek deposu. */
export const fiyatDeposu = fiyatDeposuKur({
  simdi: () => Date.now(),
  kareIste,
  aralikKur: (fn, ms) => setInterval(fn, ms),
  aralikSil: t => clearInterval(t as ReturnType<typeof setInterval>),
});
