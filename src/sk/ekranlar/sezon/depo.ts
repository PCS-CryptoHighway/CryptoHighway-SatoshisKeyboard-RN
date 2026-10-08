/**
 * Sezon · Etkinlik takvimi · VIP durum depoları (A-19) — iOS
 * `HighwayPassViewModel.shared` · `LiveEventsViewModel.shared` ·
 * `VIPViewModel.shared` karşılığı (tekil, 30 sn bayatlık eşiği).
 *
 * Sunucu tek kaynaktır: toplama tetiklenir, sonuç gelince ev YENİDEN çekilir
 * (claimed durumu sunucudan). Ağ düşerse ekran karanlık kalır — sahte değer yok.
 */
import { create } from 'zustand';
import { queryClient } from '../../../providers/QueryProvider';
import { useAuthStore } from '../../../store/authStore';
import { sT } from './dil';
import {
  ANAHTAR,
  duyur,
  kademeKarari,
  mantikOku,
  premiumKarari,
  sayiOku,
  vipKarari,
  yaz,
} from './kutlama';
import {
  sezonEviGetir,
  sezonHepsiniTopla,
  sezonKademesiTopla,
  takvimGetir,
  vipDurumuGetir,
} from './servis';
import type { EtkinlikTakvimi, SezonEvi, VipDurumu } from './tipler';

/** iOS `fetchIfStale` — son çekimden 30 sn geçmediyse tekrar sorulmaz. */
export const BAYATLIK_MS = 30_000;
const bayatMi = (son: number | undefined, simdi = Date.now()) => son === undefined || simdi - son >= BAYATLIK_MS;

/** iOS `userVM.refreshAfterAction()` — cüzdan REST'ten yeniden okunur. */
export const cuzdaniTazele = () => {
  const uid = useAuthStore.getState().user?.uid;
  queryClient.invalidateQueries({ queryKey: ['wallet', uid] }).catch(() => undefined);
};

// ═══ HIGHWAY PASS ═══════════════════════════════════════════════════════

/** Toplu toplama anahtarı — iOS `claimingKey == "ALL"`. */
export const HEPSI = 'ALL';

type SezonDeposu = {
  ev?: SezonEvi;
  yukleniyor: boolean;
  /** Şu an toplanan "tier:track" ya da `HEPSI`. */
  toplanan?: string;
  /** Az önce toplanan (1,6 sn morph). */
  yeniToplanan?: string;
  sonGetirme?: number;
  tazeyseGetir: () => void;
  getir: (yuklemeGoster?: boolean) => Promise<void>;
  topla: (tier: number, track: string) => Promise<void>;
  hepsiniTopla: () => Promise<void>;
};

const uyari = (kimlik: string, baslik: string, govde: string) => duyur({ kimlik, baslik, govde, ton: 'uyari', his: 'uyari' });

/** Kademe atlaması + premium açılışı (iOS: önce premium, sonra kademe). */
const sezonAnlariniDenetle = async (ev: SezonEvi) => {
  if (!ev.available || !ev.season || !ev.progress) return;
  const kod = ev.season.code;
  const p = premiumKarari(await mantikOku(ANAHTAR.gorulenPremium(kod)), ev.progress.premium);
  if (p.kaydet !== undefined) await yaz(ANAHTAR.gorulenPremium(kod), p.kaydet);
  if (p.kutla) {
    duyur({
      kimlik: `season-premium-${kod}`,
      baslik: sT('pass.unlocked.title', 'Premium Lane Unlocked'),
      govde: sT('pass.unlocked.sub', ''),
      ton: 'premium',
      his: 'heavy', // iOS purchaseAscension rank 2 → isSupernova → .heavy
    });
  }
  const tier = ev.progress.tier;
  const k = kademeKarari(await sayiOku(ANAHTAR.gorulenKademe(kod)), tier);
  if (k.kaydet !== undefined) await yaz(ANAHTAR.gorulenKademe(kod), k.kaydet);
  if (k.kutla) {
    // Kuşanılan doktrin RN'de yok (iOS `identityAmbienceLine`) → iOS'un "plain" dalı.
    duyur({
      kimlik: `season-tierup-${kod}-${tier}`,
      ust: sT('pass.cer.header.plain', '◇  HIGHWAY PASS · TIER %d  ◇', tier),
      baslik: sT('pass.notif.tierUp', 'Tier %d Reached', tier),
      govde: sT('pass.cer.plain', ''),
      ton: 'kutlama',
      his: 'heavy', // iOS isMilestone: true → .heavy
    });
  }
};

export const useSezonDeposu = create<SezonDeposu>((set, get) => ({
  ev: undefined,
  yukleniyor: false,
  toplanan: undefined,
  yeniToplanan: undefined,
  sonGetirme: undefined,

  tazeyseGetir: () => {
    if (bayatMi(get().sonGetirme)) get().getir().catch(() => undefined);
  },

  getir: async (yuklemeGoster = true) => {
    set({ sonGetirme: Date.now(), ...(yuklemeGoster ? { yukleniyor: true } : null) });
    const s = await sezonEviGetir();
    if (s.hata) {
      set({ yukleniyor: false }); // sessiz düş — yüzey karanlık kalır (iOS)
      return;
    }
    set({ ev: s.veri, yukleniyor: false });
    await sezonAnlariniDenetle(s.veri);
  },

  topla: async (tier, track) => {
    const kimlik = `${tier}:${track}`;
    if (get().toplanan) return;
    set({ toplanan: kimlik });
    const s = await sezonKademesiTopla(tier, track);
    set({ toplanan: undefined });
    if (s.hata) {
      uyari(`season-claim-err-${kimlik}`, sT('pass.err.title', 'No answer from the Pass'), sT('pass.err.one', ''));
      return;
    }
    const altin = s.veri.reward?.deltaGold ?? 0;
    if (s.veri.claimed) {
      const zirve = tier === (get().ev?.season?.maxTier ?? 0);
      duyur({
        kimlik: `season-claim-${kimlik}`,
        ust: sT('pass.cer.footer', ''),
        baslik: sT('pass.claim.one', 'Tier %d Claimed', tier),
        govde: altin > 0 ? sT('pass.claim.gold', '+%@ Gold secured.', `${altin}`) : sT('pass.claim.plain', ''),
        ton: track === 'PREMIUM' || zirve ? 'premium' : 'kutlama',
        his: zirve ? 'heavy' : 'success', // iOS milestone: isMax → .heavy, değilse .successPop
      });
      set({ yeniToplanan: kimlik });
      setTimeout(() => {
        if (get().yeniToplanan === kimlik) set({ yeniToplanan: undefined });
      }, 1600);
      cuzdaniTazele();
    } else {
      // SESSİZ 200: `{ claimed:false, alreadyClaimed:true }` — sebep söylenir (iOS 2026-08-23).
      uyari(`season-none-${kimlik}`, sT('pass.none.title', 'Nothing to collect'), sT('pass.none.one', ''));
    }
    await get().getir(false);
  },

  hepsiniTopla: async () => {
    if (get().toplanan) return;
    set({ toplanan: HEPSI });
    const s = await sezonHepsiniTopla();
    set({ toplanan: undefined });
    if (s.hata) {
      uyari('season-claim-err-all', sT('pass.err.title', 'No answer from the Pass'), sT('pass.err.many', ''));
      return;
    }
    const alinan = s.veri.granted.filter(g => g.claimed);
    const toplam = alinan.reduce((t, g) => t + (g.reward?.deltaGold ?? 0), 0);
    if (alinan.length) {
      duyur({
        kimlik: 'season-claim-all',
        ust: sT('pass.cer.footer', ''),
        baslik: sT('pass.claim.many', '%d Rewards Claimed', alinan.length),
        govde: toplam > 0 ? sT('pass.claim.manyGold', '+%@ Gold', `${toplam}`) : sT('pass.claim.manyPlain', ''),
        ton: 'premium',
        his: 'heavy', // iOS milestone: true → .heavy
      });
      cuzdaniTazele();
    } else {
      // İki boş yol da HTTP 200 + boş liste; istemci ayırt edemez → sebep UYDURULMAZ.
      uyari('season-none-all', sT('pass.none.title', 'Nothing to collect'), sT('pass.none.many', ''));
    }
    await get().getir(false);
  },
}));

// ═══ LIVE EVENTS (takvim) ═══════════════════════════════════════════════

type TakvimDeposu = {
  takvim?: EtkinlikTakvimi;
  yukleniyor: boolean;
  sonGetirme?: number;
  tazeyseGetir: () => void;
  getir: () => Promise<void>;
};

export const useTakvimDeposu = create<TakvimDeposu>((set, get) => ({
  takvim: undefined,
  yukleniyor: false,
  sonGetirme: undefined,
  tazeyseGetir: () => {
    if (bayatMi(get().sonGetirme)) get().getir().catch(() => undefined);
  },
  getir: async () => {
    set({ sonGetirme: Date.now(), yukleniyor: true });
    const s = await takvimGetir();
    set(s.hata ? { yukleniyor: false } : { takvim: s.veri, yukleniyor: false });
  },
}));

// ═══ VIP ════════════════════════════════════════════════════════════════

type VipDeposu = {
  durum?: VipDurumu;
  yukleniyor: boolean;
  sonGetirme?: number;
  tazeyseGetir: () => void;
  getir: () => Promise<void>;
};

export const useVipDeposu = create<VipDeposu>((set, get) => ({
  durum: undefined,
  yukleniyor: false,
  sonGetirme: undefined,
  tazeyseGetir: () => {
    if (bayatMi(get().sonGetirme)) get().getir().catch(() => undefined);
  },
  getir: async () => {
    set({ sonGetirme: Date.now(), yukleniyor: true });
    const s = await vipDurumuGetir();
    if (s.hata) {
      set({ yukleniyor: false });
      return;
    }
    set({ durum: s.veri, yukleniyor: false });
    if (!s.veri.available) return;
    const k = vipKarari(await sayiOku(ANAHTAR.vipSonKademe), s.veri.tier);
    if (k.kaydet !== undefined) await yaz(ANAHTAR.vipSonKademe, k.kaydet);
    if (k.kutla) {
      duyur({
        kimlik: `vip-rankup-${s.veri.tier}`,
        ust: sT('vip.rankUp.header', '◇  VIP RANK UP  ◇'),
        baslik: sT('vip.rankUp.title', '%@ Unlocked', s.veri.tierName ?? 'VIP'),
        govde: sT('vip.rankUp.desc', ''),
        ton: 'premium',
        his: 'heavy', // iOS VIPViewModel isMilestone: true → .heavy
      });
    }
  },
}));

/** Test ve oturum kapanışı: üç depo başlangıç hâline. */
export const sezonDepolariniSifirla = () => {
  useSezonDeposu.setState({ ev: undefined, yukleniyor: false, toplanan: undefined, yeniToplanan: undefined, sonGetirme: undefined });
  useTakvimDeposu.setState({ takvim: undefined, yukleniyor: false, sonGetirme: undefined });
  useVipDeposu.setState({ durum: undefined, yukleniyor: false, sonGetirme: undefined });
};
