/**
 * Oyun salonunun durumu (A-21).
 *
 *   · `useArena`   — iOS `FightArenaViewModel` (tek kopya): ev, bout yaşam
 *     döngüsü startBout → aktifBout → bantGonder → sonuc → boutKapat.
 *     Görünürlük TAMAMEN sunucuda (`FIGHTARENA_ENABLED`): `available:false`
 *     iken hiçbir yüzey çizilmez; istemci karar vermez.
 *   · `useKozmetik` — iOS `CosmeticViewModel` (tek kopya): vitrin tavanı,
 *     sıradaki slot fiyatı ve makbuz SUNUCUDAN. Burada hiçbir sayı yazılı değil.
 *   · `useSalonEsyalari` / `useTmeEvi` — react-query; anahtarlar `['user-items', uid, …]`
 *     önekiyle: `sk:wallet` dürtüsü (cuzdanDurtusu) bunları da bayatlatır.
 *
 * iOS'tan bilinçli fark: ev okunamazsa iOS sessiz düşer (yüzey görünmez);
 * burada `evHatasi` tutulur ve Dōjō kapısı OFFLINE yazar — "okunamadı" ile
 * "kapalı" aynı şekle sahip olamaz (RN CLAUDE.md "ölçülemeyen şey").
 */
import { create } from 'zustand';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/authStore';
import {
  arenaEviGetir,
  kosuBaslat,
  kosuBitir,
  kozmetikKatalogGetir,
  tmeEviGetir,
  tumEsyalariGetir,
  vitrinSlotuSatinAl,
  type SalonHatasi,
} from './servis';
import type { ArenaEvi, BantGirdisi, KosuBasladi, KosuBitti, KozmetikKatalog, KozmetikMakbuz, SalonEsyasi, TmeEvi } from './tipler';

const TAZELIK_MS = 60_000;
const simdi = () => Date.now();

// ── Arena ───────────────────────────────────────────────────────────────

type ArenaDurumu = {
  ev: ArenaEvi | undefined;
  /** Son okuma düştü mü (ağ/sunucu) — `ev` son bilinen hâliyle kalır. */
  evHatasi: boolean;
  sonOkuma: number | undefined;
  aktifBout: KosuBasladi | undefined;
  baslayanKata: string | undefined;
  baslatmaHatasi: SalonHatasi | undefined;
  sonuc: KosuBitti | undefined;
  gonderiliyor: boolean;
  gonderimHatasi: boolean;

  evGetir: () => Promise<void>;
  bayatsaGetir: () => void;
  boutBaslat: (kataId: string) => Promise<void>;
  bantGonder: (runId: string, bant: BantGirdisi[]) => Promise<void>;
  boutKapat: () => void;
  birDaha: () => void;
  ilerle: (kataId: string) => void;
};

export const useArena = create<ArenaDurumu>((set, get) => ({
  ev: undefined,
  evHatasi: false,
  sonOkuma: undefined,
  aktifBout: undefined,
  baslayanKata: undefined,
  baslatmaHatasi: undefined,
  sonuc: undefined,
  gonderiliyor: false,
  gonderimHatasi: false,

  evGetir: async () => {
    set({ sonOkuma: simdi() });
    const s = await arenaEviGetir();
    if (s.hata) set({ evHatasi: true });
    else set({ ev: s.veri, evHatasi: false });
  },

  bayatsaGetir: () => {
    const t = get().sonOkuma;
    if (t !== undefined && simdi() - t < TAZELIK_MS) return;
    get().evGetir();
  },

  boutBaslat: async kataId => {
    if (get().baslayanKata) return;
    set({ baslayanKata: kataId, sonuc: undefined, gonderimHatasi: false, baslatmaHatasi: undefined });
    const s = await kosuBaslat(kataId);
    if (s.hata) {
      set({ baslayanKata: undefined, baslatmaHatasi: s.hata });
      // Merdiven sunucuda değişmiş olabilir (KATA_LOCKED): ev yeniden okunur.
      if (s.hata.status !== undefined) get().evGetir();
      return;
    }
    set({ baslayanKata: undefined, aktifBout: s.veri });
  },

  bantGonder: async (runId, bant) => {
    if (get().gonderiliyor) return;
    set({ gonderiliyor: true, gonderimHatasi: false });
    const s = await kosuBitir(runId, bant);
    if (s.hata) {
      set({ gonderiliyor: false, gonderimHatasi: true });
      return;
    }
    set({ gonderiliyor: false, sonuc: s.veri });
    // Slot sayacı + merdiven kilidi + en iyi kuşak sunucudan tazelenir.
    get().evGetir();
  },

  boutKapat: () => set({ aktifBout: undefined, sonuc: undefined, gonderiliyor: false, gonderimHatasi: false }),

  /** "ONE MORE BOUT" / "ATTACK AGAIN" — bedava: aynı kata için taze koşu. */
  birDaha: () => {
    const kataId = get().aktifBout?.kata.id;
    if (!kataId) return;
    set({ aktifBout: undefined, sonuc: undefined });
    get().boutBaslat(kataId);
  },

  /** MERDİVEN YASASI — az önce açılan düğüme doğrudan geçiş (bedeli yalnız beceri). */
  ilerle: kataId => {
    set({ aktifBout: undefined, sonuc: undefined });
    get().boutBaslat(kataId);
  },
}));

// ── Kozmetik (vitrin tavanı + slot satın alma) ──────────────────────────

/** Sunucu bilmiyorken (yüklenmedi) taban — iOS `showcaseSlots ?? 3`, Server `SHOWCASE_BASE_SLOTS`. */
export const VITRIN_TABANI = 3;

type KozmetikDurumu = {
  katalog: KozmetikKatalog | undefined;
  sonOkuma: number | undefined;
  satinAliniyor: boolean;
  hata: string | undefined;
  /** Son satın alma MAKBUZU — sunucunun "senden şu kadar aldım" cevabı. */
  makbuz: KozmetikMakbuz | undefined;

  getir: () => Promise<void>;
  bayatsaGetir: () => void;
  slotAl: () => Promise<boolean>;
  makbuzOkundu: () => void;
};

export const useKozmetik = create<KozmetikDurumu>((set, get) => ({
  katalog: undefined,
  sonOkuma: undefined,
  satinAliniyor: false,
  hata: undefined,
  makbuz: undefined,

  getir: async () => {
    set({ sonOkuma: simdi() });
    const s = await kozmetikKatalogGetir();
    if (s.hata) set({ hata: s.hata.message, sonOkuma: undefined });
    else set({ katalog: s.veri, hata: undefined });
  },

  bayatsaGetir: () => {
    const { sonOkuma, katalog } = get();
    if (sonOkuma !== undefined && katalog && simdi() - sonOkuma < TAZELIK_MS) return;
    get().getir();
  },

  slotAl: async () => {
    if (get().satinAliniyor) return false;
    // Eski makbuz ÖNCE silinir: çağrı düşerse bir önceki harcamanınki bu turunki sanılmasın.
    set({ satinAliniyor: true, hata: undefined, makbuz: undefined });
    const s = await vitrinSlotuSatinAl();
    if (s.hata) {
      set({ satinAliniyor: false, hata: s.hata.message });
      return false;
    }
    set({ satinAliniyor: false, makbuz: s.veri });
    // Yeni tavan ve sıradaki fiyat sunucudan yeniden okunur — istemci saymaz.
    get().getir();
    return true;
  },

  makbuzOkundu: () => set({ makbuz: undefined }),
}));

/** Vitrin tavanının TEK kaynağı. */
export const vitrinTavani = (k: KozmetikKatalog | undefined): number => k?.showcase.slots ?? VITRIN_TABANI;

// ── Sorgular ────────────────────────────────────────────────────────────

const atarsa = async <T>(p: Promise<{ veri?: T; hata?: SalonHatasi }>): Promise<T> => {
  const s = await p;
  if (s.hata) throw new Error(s.hata.message);
  return s.veri as T;
};

/** Kullanıcının bütün eşyaları — kimlik sayımı, duruş kilidi, vitrin seçicisi. */
export const useSalonEsyalari = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useQuery<SalonEsyasi[]>({
    queryKey: ['user-items', uid, 'salon'],
    enabled: !!uid,
    queryFn: () => atarsa(tumEsyalariGetir(uid as string)),
  });
};

/** Son okunan TRUE MIND kapısı (`available`); okunmadıysa `undefined`. Çekmece çipinin yolu okur. */
let tmeSonKapi: boolean | undefined;
export const tmeKapisi = (): boolean | undefined => tmeSonKapi;
/** Okumanın kendisi yazar (`useTmeEvi`); başka yazar yok. */
export const tmeKapisiniYaz = (ev: TmeEvi): void => {
  tmeSonKapi = ev.available === true;
};

/**
 * TRUE MIND evi — Dōjō odasının mührü `available` + zincir gününü, Activity TRUE MIND kartı
 * (Blok 147) evin tamamını okur.
 */
export const useTmeEvi = () => {
  const uid = useAuthStore(s => s.user?.uid);
  return useQuery<TmeEvi>({
    queryKey: ['tme-home', uid],
    enabled: !!uid,
    queryFn: async () => {
      const ev = await atarsa(tmeEviGetir());
      tmeKapisiniYaz(ev);
      return ev;
    },
  });
};
