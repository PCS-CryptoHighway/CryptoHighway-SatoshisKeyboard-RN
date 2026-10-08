/**
 * İLERLEME — paylaşılan durum (A-18). iOS'taki VM'lerin Android karşılığı:
 *   `useSeriDurumu`    ← SignalViewModel (signalProgress + roadBreak + seremoni)
 *   `useGunlukDurumu`  ← DailyChallengeViewModel.shared (60 sn bayatlık)
 *   `useOdulDurumu`    ← RewardViewModel
 *   `useSezonDurumu`   ← HighwayPassViewModel.shared.available (30 sn bayatlık)
 *   `useTallyDurumu`   ← TallyViewModel
 *   `useTorenKuyrugu`  ← AchievementCelebrationHost'un TEK kuyruğu (küresel
 *                        `SkTorenHost` çizer; host yokken bu dilimin ekranları)
 *
 * Kural: okunamayan şey `undefined` kalır ve ekran "okunamadı" der; sıfır
 * basılmaz. Her `oku` yarışa dayanıklıdır: geç dönen eski yanıt yenisini ezmez.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { t, dilKodu } from './dil';
import { fx } from '../../fx/fx';
import { buyukHarf } from '../../harf/harf';
import { isoCoz } from './kurallar';
import {
  gunlukDurumOku,
  gunlukGorevOku,
  gunlukTahsilEt,
  kampanyalarOku,
  seriIlerlemesiOku,
  sezonAcikMiOku,
  tallyCek,
  tallyOku,
  yolToreniOnayla,
} from './servis';
import type {
  GunlukDurum,
  GunlukGorev,
  GunlukTahsil,
  OdulKampanyasi,
  SeriIlerlemesi,
  TallyDefteri,
  YolKirilmasi,
  YolToreni,
} from './tipler';
import { TallyHatti, tallyToreni } from './tally';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';

// ── Tören kuyruğu ────────────────────────────────────────────────────────

export type Toren = {
  id: string;
  /** Üst satır ("◇  DAILY OPERATION COMPLETE  ◇"). */
  ust: string;
  baslik: string;
  aciklama: string;
  /** SF adı (kendi `ikon.tsx`) ya da seri rozeti (`StreakBadgeT{n}`). */
  glif?: string;
  rozet?: string;
  /** Tema rolü ya da kimlik hex'i. */
  renk: { rol: 'vurgu' | 'menekse' | 'amber' | 'zarar' } | { hex: string };
  kilometreTasi: boolean;
  /** Gösterildiği an (ör. THE ROAD ack'i — sunucu "gösterildi"yi yazar). */
  gosterildi?: () => void;
};

type TorenKuyrugu = {
  kuyruk: Toren[];
  /** Takılı küresel host sayısı (`SkTorenHost`). > 0 iken ekran içi katmanlar çizmez. */
  kureselHost: number;
  ekle: (t: Toren) => void;
  kapat: () => void;
  /** Host takılınca çağırır; dönen fonksiyon sökülürken kaydı düşürür. */
  kureselHostTak: () => () => void;
};

export const useTorenKuyrugu = create<TorenKuyrugu>((set, get) => ({
  kuyruk: [],
  kureselHost: 0,
  ekle: tor => {
    if (get().kuyruk.some(x => x.id === tor.id)) return;
    set({ kuyruk: [...get().kuyruk, tor] });
  },
  kapat: () => set({ kuyruk: get().kuyruk.slice(1) }),
  kureselHostTak: () => {
    set({ kureselHost: get().kureselHost + 1 });
    return () => set({ kureselHost: Math.max(0, get().kureselHost - 1) });
  },
}));

/**
 * Günlük tahsil töreninin üst satırı. KARAR 65: Daily Operation'ın adı oyuncunun dilinde
 * (EN iOS'la bayt bayt aynı "◇  DAILY OPERATION COMPLETE  ◇"; TR "◇  GÜNLÜK OPERASYON TAMAM  ◇").
 * "FIRST DAILY CLAIM" bu kararın dışında, iOS'taki gibi EN kalır.
 */
export const gunlukTorenUstu = (ilk: boolean): string =>
  ilk
    ? '◇  FIRST DAILY CLAIM  ◇'
    : `◇  ${buyukHarf(t('daily.claim.title'), 'dil')}  ◇`;

// ── Seri (Streak Hub · Achievements) ─────────────────────────────────────

type SeriDurumu = {
  ilerleme?: SeriIlerlemesi;
  okunuyor: boolean;
  /** THE ROAD — kırılma gerçeği oturum boyunca tutulur; seri 2'ye yürüyünce düşer. */
  kirilma?: YolKirilmasi;
  /** Bu oturumda ack'e GİDEN basamaklar (çift tören / çift ack yok). */
  onaylanan: Set<number>;
  oku: () => Promise<void>;
  /** Test / oturum kapanışı. */
  sifirla: () => void;
};

let seriSurum = 0;

export const useSeriDurumu = create<SeriDurumu>((set, get) => ({
  ilerleme: undefined,
  okunuyor: false,
  kirilma: undefined,
  onaylanan: new Set(),
  oku: async () => {
    const surum = ++seriSurum;
    set({ okunuyor: true });
    const s = await seriIlerlemesiOku();
    if (surum !== seriSurum) return;
    // iOS: "Silent fail — progress is non-critical" — eldeki değer korunur.
    if (s.tur !== 'tamam') {
      set({ okunuyor: false });
      return;
    }
    const p = s.veri;
    let kirilma = get().kirilma;
    if (p.streakBroken === true && (p.brokenFrom ?? 0) > 0) {
      kirilma = { gun: p.brokenFrom as number, bitti: isoCoz(p.brokenAt), enUzun: p.longestStreak, muhur: p.sealedMilestoneCount ?? 0 };
    } else if (p.currentStreak >= 2) {
      kirilma = undefined;
    }
    set({ ilerleme: p, okunuyor: false, kirilma });
    yolToreniniKuyruga(p.pendingCeremony ?? []);
  },
  sifirla: () => set({ ilerleme: undefined, okunuyor: false, kirilma: undefined, onaylanan: new Set() }),
}));

/**
 * Bekleyen basamak töreni — sunucu `ceremonyShownAt IS NULL` satırlarını
 * gönderir. Retro kaskadında EN YÜKSEK basamak tören olur, hepsi ack'lenir.
 * ⚠ Ack TÖREN GÖSTERİLDİĞİ AN gider (iOS host'a yollar yollamaz ack'ler):
 *   gösterilmeyen tören ack'lenseydi iOS'ta da bir daha gösterilmezdi.
 */
const yolToreniniKuyruga = (bekleyen: YolToreni[]) => {
  const { onaylanan } = useSeriDurumu.getState();
  const liste = bekleyen.filter(x => !onaylanan.has(x.day)).sort((a, b) => a.day - b.day);
  const tepe = liste[liste.length - 1];
  if (!tepe) return;
  const gunler = liste.map(x => x.day);
  gunler.forEach(g => onaylanan.add(g));
  const ad = dilKodu() === 'tr' ? tepe.titleTr : tepe.titleEn;
  useTorenKuyrugu.getState().ekle({
    id: `streak-milestone-${tepe.day}`,
    ust: t('road.ceremony.header'),
    baslik: t('road.ceremony.title', ad, tepe.day),
    aciklama: t('road.ceremony.sealed'),
    rozet: tepe.markAsset,
    // iOS: kuşanılan doktrinin aksanı, yoksa `KimlikRenkleri.tempest`. RN'de kimlik
    // kuşanma sistemi yok → tempest.
    renk: { hex: KIMLIK_TEMPEST },
    kilometreTasi: true,
    gosterildi: () => {
      yolToreniOnayla(gunler).then(s => {
        // Ack düştü → sunucu satırı NULL bıraktı → sonraki okuma yeniden getirir.
        if (s.tur !== 'tamam') gunler.forEach(g => useSeriDurumu.getState().onaylanan.delete(g));
      });
    },
  });
};

/** iOS `KimlikRenkleri.tempest` (Extensions&Enums/KimlikRenkleri.swift). */
export const KIMLIK_TEMPEST = '35E0FF';

// ── Daily Challenge ──────────────────────────────────────────────────────

type GunlukDurumu = {
  gorev?: GunlukGorev;
  durum?: GunlukDurum;
  yukleniyor: boolean;
  tahsilEdiliyor: boolean;
  hata?: string;
  sonuc?: GunlukTahsil;
  sonOkuma?: number;
  gorevOku: () => Promise<void>;
  durumOku: () => Promise<void>;
  /** 60 sn pencere — fırtına yok. */
  bayatsaOku: (simdi?: number) => void;
  tahsilEt: (uid?: string) => Promise<GunlukTahsil | undefined>;
  /** KARAR 36 bağlama sheet'i (iOS `SKOdulDuvari(kaynak: "daily_challenge")` → `.presentAccountLink`). */
  hesapBaglaAcik: boolean;
  hesapBaglaAc: () => void;
  hesapBaglaKapat: () => void;
  sifirla: () => void;
};

let gorevSurum = 0;
let durumSurum = 0;
export const ILK_TAHSIL_ANAHTARI = 'dailyChallengeFirstClaimEver';

/**
 * HESAP kapsamlı cihaz anahtarı (iOS `HesapKapsami`: kazanım işaretleri hesap
 * değişince silinir). RN'de silen bir merkez yok; anahtar uid'le ADLANIR —
 * aynı telefondaki ikinci hesap birincinin işaretini görmez. uid yoksa yazılmaz.
 */
export const hesapAnahtari = (uid: string | undefined, anahtar: string): string | undefined =>
  uid ? `hk.${uid}.${anahtar}` : undefined;

export const useGunlukDurumu = create<GunlukDurumu>((set, get) => ({
  yukleniyor: false,
  tahsilEdiliyor: false,
  hesapBaglaAcik: false,
  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
  gorevOku: async () => {
    const surum = ++gorevSurum;
    set({ yukleniyor: true, hata: undefined });
    const s = await gunlukGorevOku();
    if (surum !== gorevSurum) return;
    if (s.tur === 'tamam') set({ gorev: s.veri, yukleniyor: false });
    else set({ yukleniyor: false, hata: s.mesaj });
  },
  /** Sessiz: durum düşse de modifier kartı çalışır (iOS ile aynı). */
  durumOku: async () => {
    const surum = ++durumSurum;
    const s = await gunlukDurumOku();
    if (surum !== durumSurum) return;
    if (s.tur === 'tamam') set({ durum: s.veri });
  },
  bayatsaOku: (simdi = Date.now()) => {
    const son = get().sonOkuma;
    if (son !== undefined && simdi - son < 60_000) return;
    set({ sonOkuma: simdi });
    get().gorevOku();
    get().durumOku();
  },
  tahsilEt: async uid => {
    if (get().tahsilEdiliyor) return undefined;
    set({ tahsilEdiliyor: true, hata: undefined });
    const s = await gunlukTahsilEt();
    if (s.tur !== 'tamam') {
      set({ tahsilEdiliyor: false, hata: s.mesaj });
      fx.sistem('error', 'uyari'); // iOS DailyChallengeViewModel: play(.error, haptic: .warning)
      return undefined;
    }
    set({ tahsilEdiliyor: false, sonuc: s.veri });
    if (s.veri.success) {
      // İlk tahsil ömürde bir kez — cihazda kalıcı işaret (iOS UserDefaults ile aynı ad).
      let ilk = false;
      const anahtar = hesapAnahtari(uid, ILK_TAHSIL_ANAHTARI);
      try {
        if (anahtar) {
          ilk = (await AsyncStorage.getItem(anahtar)) !== 'true';
          if (ilk) await AsyncStorage.setItem(anahtar, 'true');
        }
      } catch {
        ilk = false;
      }
      useTorenKuyrugu.getState().ekle({
        id: `daily-claim-${get().gorev?.date ?? String(Date.now())}`,
        ust: gunlukTorenUstu(ilk),
        baslik: t(ilk ? 'daily.claim.title.first' : 'daily.claim.title'),
        // iOS dalga-8 (h.34): P1X → sanal $ (÷100), şablon `+%@`.
        aciklama: t(ilk ? 'daily.claim.body.first' : 'daily.claim.body', p1xMetni(s.veri.rewardP1x, seciliParaDili())),
        glif: ilk ? 'flame.fill' : 'calendar.badge.clock',
        renk: ilk ? { rol: 'menekse' } : { hex: 'FFD700' },
        kilometreTasi: false,
      });
      get().durumOku();
    } else {
      fx.sistem('dismiss', 'light'); // iOS DailyChallengeViewModel: zaten alındı / eşik yok → play(.dismiss, haptic: .light)
    }
    return s.veri;
  },
  sifirla: () =>
    set({ gorev: undefined, durum: undefined, yukleniyor: false, tahsilEdiliyor: false, hata: undefined, sonuc: undefined, sonOkuma: undefined, hesapBaglaAcik: false }),
}));

// ── Rewards ──────────────────────────────────────────────────────────────

type OdulDurumu = {
  kampanyalar: OdulKampanyasi[];
  yukleniyor: boolean;
  hata?: string;
  oku: () => Promise<void>;
};

let odulSurum = 0;
export const useOdulDurumu = create<OdulDurumu>(set => ({
  kampanyalar: [],
  yukleniyor: false,
  oku: async () => {
    const surum = ++odulSurum;
    set({ yukleniyor: true, hata: undefined });
    const s = await kampanyalarOku();
    if (surum !== odulSurum) return;
    if (s.tur === 'tamam') set({ kampanyalar: s.veri, yukleniyor: false });
    else set({ yukleniyor: false, hata: s.mesaj });
  },
}));

type SezonDurumu = {
  /** `undefined` = bilinmiyor (okunamadı) → kapı LFA'ya açılır (iOS `available == true` şartı). */
  acik?: boolean;
  sonOkuma?: number;
  bayatsaOku: (simdi?: number) => void;
};

export const useSezonDurumu = create<SezonDurumu>((set, get) => ({
  bayatsaOku: (simdi = Date.now()) => {
    const son = get().sonOkuma;
    if (son !== undefined && simdi - son < 30_000) return;
    set({ sonOkuma: simdi });
    sezonAcikMiOku().then(s => {
      if (s.tur === 'tamam') set({ acik: s.veri });
    });
  },
}));

// ── THE TALLY ────────────────────────────────────────────────────────────

type TallyDurumu = {
  /** `undefined` = okunamadı — SIFIR BASILMAZ. */
  defter?: TallyDefteri;
  okunuyor: boolean;
  oku: () => Promise<void>;
  cek: (dugum: number) => Promise<void>;
};

export const useTallyDurumu = create<TallyDurumu>((set, get) => ({
  okunuyor: false,
  oku: async () => {
    if (get().okunuyor) return;
    set({ okunuyor: true });
    const s = await tallyOku();
    set({ okunuyor: false, ...(s.tur === 'tamam' ? { defter: s.veri } : {}) });
  },
  cek: async dugum => {
    const s = await tallyCek(dugum);
    if (s.tur === 'tamam') {
      // TÖREN YALNIZ GERÇEK ÇEKİMDE: `replayed` = zaten dolaptaydı.
      const d = TallyHatti.dugumler.find(x => x.sira === s.veri.knot);
      if (s.veri.drawn && d) {
        const k = tallyToreni(d);
        useTorenKuyrugu.getState().ekle({
          id: k.id,
          ust: t(k.baslikAnahtari),
          baslik: t(k.adAnahtari),
          aciklama: t(k.aciklamaAnahtari),
          glif: k.glif,
          renk: { hex: 'FFD700' },
          kilometreTasi: k.kilometreTasi,
        });
      }
    }
    // Defter elle güncellenmez — yeniden OKUNUR (ikinci gerçek yok).
    await get().oku();
  },
}));
