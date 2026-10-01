/**
 * SK terminali SUNUCU KÖPRÜSÜ (A-9; iOS `SKTerminalServisi.swift`).
 *
 * Para değiştiren HER sayı sunucudan gelir (M1-D §4.6): kotasyon, açılış,
 * tetik, kapanış karnesi, ay maliyeti. İstemcinin kendi hesabı yalnız
 * GÖRÜNTÜDÜR (pozisyon kartının 250 ms'lik işareti, `kural/perps.rules.ts` —
 * sunucunun kural dosyasının kopyası). Kural uydurulmaz.
 *
 * ═══ SERVİS VAR MI ════════════════════════════════════════════════════
 * Oturum + `GET /markets` 200 (bayrak `SK_TERMINAL_ENABLED` bu hesap için
 * açık). Biri yoksa `acik === false` ve NEDENİ `neden`de: tuşlar sönük, tek
 * satır dürüst durum. SİM yok, uydurma yok.
 *
 * ═══ YAPI ═════════════════════════════════════════════════════════════
 * Depo `terminalDeposuKur(istemci)` ile kurulur: uygulama `apiClient`i
 * (Firebase ID token, `Accept-Language`) verir, testler sahte istemci.
 * Geçişler `makine.ts`in saf azaltıcılarıdır; burada yalnız ağ ve sıra var.
 */
import { create } from 'zustand';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { sinifla, sunucuHatasiniSinifla, TerminalIstekHatasi, type TerminalHatasi } from './hata';
import { girdiSayisi } from './bicim';
import { kaydiDogrula, type DogrulamaSonucu } from './kural/kanon';
import {
  EMIR_BASLANGIC,
  POZISYON_BASLANGIC,
  emirAzalt,
  kotasyonAnahtari,
  marj,
  pozisyonAzalt,
  type EmirDurumu,
  type EmirOlayi,
  type PozisyonDurumu,
  type PozisyonOlayi,
} from './makine';
import {
  akisCoz,
  imzaAnahtariCoz,
  islemSayfasiCoz,
  kapaliIslemCoz,
  kotasyonCoz,
  pazarlarCoz,
  pozisyonCoz,
  pozisyonListesiCoz,
  wsKapanisCoz,
  type AkisDTO,
  type ImzaAnahtariDTO,
  type KapaliIslemDTO,
  type PazarDTO,
  type PozisyonDTO,
  type Taraf,
  type TerminalModu,
  type TetikIstegi,
} from './sozlesme';

// ── İstemci ────────────────────────────────────────────────────────────
export type Yontem = 'GET' | 'POST' | 'PATCH';

/** Başarıda gövde; başarısızlıkta `TerminalIstekHatasi` ATAR. */
export type TerminalIstemcisi = (yol: string, yontem: Yontem, govde?: unknown) => Promise<unknown>;

/**
 * Uygulamanın istemcisi: `apiClient` (taban `API_URL`, Bearer Firebase ID
 * token). Taban adres yokken `new URL()` fırlatır (A-10 bulgusu) — o da
 * "ulaşılamadı"dır, uydurma yok.
 */
export const apiIstemcisi: TerminalIstemcisi = async (yol, yontem, govde) => {
  let cevap: Awaited<ReturnType<typeof apiClient.request>>;
  try {
    cevap = await apiClient.request<unknown>(yol, yontem, govde);
  } catch {
    throw new TerminalIstekHatasi({ tur: 'ulasilamadi' });
  }
  if (cevap.error) {
    throw new TerminalIstekHatasi(
      cevap.error.status === undefined ? { tur: 'ulasilamadi' } : sunucuHatasiniSinifla(cevap.error),
    );
  }
  return cevap.data;
};

/** Açılış/kapanış idempotent anahtarı (sunucu: 8–100 karakter). Güvenlik anahtarı değil. */
export const istemciAnahtari = (): string =>
  `rn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`;

// ── Depo ───────────────────────────────────────────────────────────────
export type TerminalDurumu = PozisyonDurumu & {
  /** `null` = henüz sorulmadı · `false` = kapalı (`neden` söyler). */
  acik: boolean | null;
  neden: TerminalHatasi | null;
  yukleniyor: boolean;
  pazarlar: PazarDTO[];
  imzaAnahtari: ImzaAnahtariDTO | null;
  ayMaliyetiUsd: number | null;
  dogrulamalar: Record<string, DogrulamaSonucu>;
  akis: AkisDTO | null;
  akisHatasi: TerminalHatasi | null;
  emir: EmirDurumu;

  yukle(): Promise<void>;
  yenile(): Promise<void>;
  emirOlayi(o: EmirOlayi): void;
  kotasyonIste(mod: TerminalModu): Promise<'tamam' | 'dustu' | 'atlandi'>;
  ac(yon: Taraf, mod: TerminalModu, canli: boolean): Promise<boolean>;
  tetikUygula(id: string, istek: TetikIstegi): Promise<boolean>;
  kapat(id: string, canli: boolean): Promise<KapaliIslemDTO | null>;
  karneDus(): void;
  dogrula(kayit: KapaliIslemDTO): DogrulamaSonucu | null;
  akisYukle(): Promise<void>;
  /** WS mesajı (`positionsDirty` · `positionClosedDetail`); başkası yok sayılır. */
  wsMesaji(m: { type: string; payload?: unknown }): void;
  /** Testler / çıkış: depo başa döner. */
  sifirla(): void;
};

export type DepoBagimliliklari = {
  istemci: TerminalIstemcisi;
  /** Oturum var mı (Firebase kullanıcısı). */
  oturum: () => boolean;
  anahtar: () => string;
};

const BOS = {
  ...POZISYON_BASLANGIC,
  acik: null,
  neden: null,
  yukleniyor: false,
  pazarlar: [],
  imzaAnahtari: null,
  ayMaliyetiUsd: null,
  dogrulamalar: {},
  akis: null,
  akisHatasi: null,
  emir: EMIR_BASLANGIC,
};

export function terminalDeposuKur(b: DepoBagimliliklari) {
  return create<TerminalDurumu>((set, get) => {
    const poz = (o: PozisyonOlayi) => set(s => pozisyonAzalt(s, o));
    const emir = (o: EmirOlayi) => set(s => ({ emir: emirAzalt(s.emir, o) }));

    const islemleriGetir = async () => islemSayfasiCoz(await b.istemci('/sk/terminal/trades?limit=12', 'GET'));
    const pozisyonlariGetir = async () => pozisyonListesiCoz(await b.istemci('/sk/terminal/positions', 'GET'));

    /** `positionsDirty`: tek liste + kayıt yeniden (debounce sunucuda, 100 ms). */
    const kirliYenile = async () => {
      if (get().acik !== true) return;
      try {
        poz({ tur: 'LISTE', pozisyonlar: await pozisyonlariGetir() });
      } catch {
        // Liste okunamadı: eldeki liste kalır; sonraki dürtü ya da tekrar basış yeniler.
      }
      try {
        const s = await islemleriGetir();
        poz({ tur: 'KAYIT', islemler: s.items });
        set({ ayMaliyetiUsd: s.monthCostsUsd });
      } catch {
        // aynı
      }
    };

    return {
      ...BOS,

      yukle: async () => {
        if (get().acik !== null || get().yukleniyor) return;
        await get().yenile();
      },

      yenile: async () => {
        if (get().yukleniyor) return;
        if (!b.oturum()) {
          set({ acik: false, neden: { tur: 'hesapGerekli' } });
          return;
        }
        set({ yukleniyor: true });
        try {
          // Açılış: dördü paralel (not §6 ağ satırı). İmza anahtarı İSTEĞE BAĞLI
          // (K4: anahtarsız sunucuda kapanış olur, imza null) — 503 terminali kapatmaz.
          const anahtarSozu = b.istemci('/sk/terminal/signing-key', 'GET').then(imzaAnahtariCoz, () => null);
          const [pazarlar, pozisyonlar, islemler] = await Promise.all([
            b.istemci('/sk/terminal/markets', 'GET').then(pazarlarCoz),
            pozisyonlariGetir(),
            islemleriGetir(),
          ]);
          const imzaAnahtari = await anahtarSozu;
          set({ pazarlar, imzaAnahtari, ayMaliyetiUsd: islemler.monthCostsUsd, acik: true, neden: null });
          poz({ tur: 'LISTE', pozisyonlar });
          poz({ tur: 'KAYIT', islemler: islemler.items });
        } catch (e) {
          set({ acik: false, neden: sinifla(e) });
        } finally {
          set({ yukleniyor: false });
        }
      },

      emirOlayi: emir,

      kotasyonIste: async mod => {
        const e = get().emir;
        const anahtar = kotasyonAnahtari(e);
        const m = marj(e);
        if (get().acik !== true || !m || !(m > 0)) {
          emir({ tur: 'KOTASYON_DUSTU', anahtar, hata: null });
          return 'atlandi';
        }
        try {
          // Kotasyon tarafsız sayılar verir (taraf yalnız giriş kaymasının yönü); iOS da `long` sorar.
          const k = kotasyonCoz(
            await b.istemci('/sk/terminal/quote', 'POST', { marketId: e.sembol, side: 'long', margin: m, mode: mod }),
          );
          emir({ tur: 'KOTASYON_GELDI', anahtar, kotasyon: k });
          return 'tamam';
        } catch (err) {
          emir({ tur: 'KOTASYON_DUSTU', anahtar, hata: sinifla(err) });
          return 'dustu';
        }
      },

      ac: async (yon, mod, canli) => {
        const anahtar = b.anahtar();
        emir({ tur: 'BAS', yon, clientKey: anahtar, canli, servisAcik: get().acik === true });
        const e = get().emir;
        if (e.asama !== 'gonderiliyor' || e.clientKey !== anahtar) return false;
        try {
          const p: PozisyonDTO = pozisyonCoz(
            await b.istemci('/sk/terminal/positions', 'POST', {
              marketId: e.sembol,
              side: yon,
              margin: marj(e),
              mode: mod,
              tp: girdiSayisi(e.tpMetni),
              sl: girdiSayisi(e.slMetni),
              trailPct: girdiSayisi(e.trailMetni),
              clientKey: anahtar,
            }),
          );
          poz({ tur: 'ACILDI', pozisyon: p });
          emir({ tur: 'ACILDI', clientKey: anahtar });
          return true;
        } catch (err) {
          emir({ tur: 'REDDEDILDI', clientKey: anahtar, hata: sinifla(err) });
          return false;
        }
      },

      tetikUygula: async (id, istek) => {
        if (istek.tp === undefined && istek.sl === undefined && istek.trailPct === undefined) return false;
        poz({ tur: 'TETIK', id });
        if (get().kartlar[id]?.asama !== 'tetikGonderiliyor') return false;
        try {
          const p = pozisyonCoz(await b.istemci(`/sk/terminal/positions/${id}/triggers`, 'PATCH', istek));
          poz({ tur: 'TETIK_TAMAM', pozisyon: p });
          return true;
        } catch (err) {
          poz({ tur: 'TETIK_HATA', id, hata: sinifla(err) });
          return false;
        }
      },

      kapat: async (id, canli) => {
        const anahtar = b.anahtar();
        poz({ tur: 'KAPAT', id, clientKey: anahtar, canli });
        const k = get().kartlar[id];
        if (k?.asama !== 'kapatiliyor' || k.clientKey !== anahtar) return null;
        try {
          const t = kapaliIslemCoz(
            await b.istemci(`/sk/terminal/positions/${id}/close`, 'POST', { clientKey: anahtar }),
          );
          poz({ tur: 'KAPANDI', id, kayit: t });
          // Ay maliyeti sunucunundur: `positionsDirty` (CLOSED) gelince kayıtla birlikte tazelenir.
          return t;
        } catch (err) {
          const h = sinifla(err);
          poz({ tur: 'KAPAT_HATA', id, hata: h });
          if (h.tur !== 'durumDegisti') return null;
          // Gözcü önce kapattı: aynı kayıt kayıttan (§4.2 close satırı).
          try {
            const s = await islemleriGetir();
            set({ ayMaliyetiUsd: s.monthCostsUsd });
            const kayit = s.items.find(t => t.id === id) ?? null;
            poz({ tur: 'KAYIT', islemler: s.items });
            poz({ tur: 'KAYITTAN', id, kayit });
            return kayit;
          } catch {
            poz({ tur: 'KAYITTAN', id, kayit: null });
            return null;
          }
        }
      },

      karneDus: () => poz({ tur: 'KARNE_DUS' }),

      dogrula: kayit => {
        const sonuc = kaydiDogrula(kayit, get().imzaAnahtari);
        if (sonuc) set(s => ({ dogrulamalar: { ...s.dogrulamalar, [kayit.id]: sonuc } }));
        return sonuc;
      },

      akisYukle: async () => {
        if (get().acik !== true) return;
        try {
          set({ akis: akisCoz(await b.istemci('/sk/terminal/flow', 'GET')), akisHatasi: null });
        } catch (err) {
          set({ akisHatasi: sinifla(err) });
        }
      },

      wsMesaji: m => {
        if (m.type === 'positionsDirty') {
          kirliYenile();
          return;
        }
        if (m.type === 'positionClosedDetail') {
          if (get().acik !== true) return;
          const kayit = wsKapanisCoz(m.payload);
          if (kayit) poz({ tur: 'WS_KAPANIS', kayit });
        }
      },

      sifirla: () => set({ ...BOS }),
    };
  });
}

/** Uygulamanın tek deposu. */
export const useTerminal = terminalDeposuKur({
  istemci: apiIstemcisi,
  oturum: () => useAuthStore.getState().user != null,
  anahtar: istemciAnahtari,
});

/**
 * Pozisyon kartındaki üç alan → PATCH gövdesi (iOS `tetikleriUygula.deger`):
 * boş alan ve eskiden değer vardı → `null` (kaldır) · boş ve yoktu → alan
 * yok · aynı değer → alan yok · yeni sayı → koy · okunamayan yazı → alan yok.
 */
export function tetikIstegiKur(
  metin: { tp: string; sl: string; trailPct: string },
  eski: { tp: number | null; sl: number | null; trailPct: number | null },
): TetikIstegi {
  const deger = (m: string, onceki: number | null): number | null | undefined => {
    if (m.trim() === '') return onceki === null ? undefined : null;
    const yeni = girdiSayisi(m);
    if (yeni === null) return undefined;
    return yeni === onceki ? undefined : yeni;
  };
  const g: TetikIstegi = {};
  const tp = deger(metin.tp, eski.tp);
  const sl = deger(metin.sl, eski.sl);
  const tr = deger(metin.trailPct, eski.trailPct);
  if (tp !== undefined) g.tp = tp;
  if (sl !== undefined) g.sl = sl;
  if (tr !== undefined) g.trailPct = tr;
  return g;
}
