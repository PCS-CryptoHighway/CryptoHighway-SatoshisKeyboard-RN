/**
 * DAILY RETURN durumu — iOS 4189979e `DailyReturnViewModel.shared` aynası (Blok 100, dilim a).
 *
 * Paylaşımlı: Activity kartı ve sahne aynı durumu okur (çift okuma yok). Sunucu tek
 * otorite (`home.available`); istemcide bayrak kapısı yok. `home`:
 *   · `undefined` — henüz okunmadı ya da okunamadı (iOS `home == nil`) → kart sıfır iz
 *   · `available:false` — sistem kapalı (dark-launch) → kart sıfır iz
 * Okuma hatası mevcut `home`u EZMEZ (iOS `sink` hatayı sessiz düşürür).
 *
 * (a) dilimi: okuma · sunum isteği · toplama (+ iOS tören merdiveni) · KARAR 53 bağlama
 * yolu. (b) dilimi (Blok 115, iOS ebcd7751): sayaç (`sunucuFarki` = iOS `serverOffset`),
 * dönüş defteri (Return Tenure Ledger, iOS anahtar adlarıyla AsyncStorage), taç
 * (kapanışta küresel tören kuyruğuna), altın patlamasının zaman referansı, bekleyen sunum
 * (ev yokken), otomatik/elle sunum kapısı ve gösterim kaydı. Hatırlatıcı bildirim Blok 121'de
 * geldi: claim ve açılış `gunlukDonus/hatirlatici.ts` (tek kapı) üstünden kurar (Blok 115'in
 * "yerel bildirim yok" hükmü kapandı).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from 'i18next';
import { create } from 'zustand';
import {
  donusToplanabilir,
  gunlukDonusEvOku,
  gunlukDonusTopla,
  type GunlukDonusEv,
  type GunlukDonusHatasi,
  type GunlukDonusTahsil,
} from '../services/gunlukDonus/gunlukDonus.service';
import { queryClient } from '../providers/QueryProvider';
import { toAppError } from '../utils/error';
import { fx } from '../sk/fx/fx';
import { useTorenKuyrugu } from '../sk/ekranlar/ilerleme/durum';
import { otomatikSessiz } from '../sk/ekranlar/gunlukDonus/kapilar';
import { dT } from '../sk/ekranlar/gunlukDonus/dil';
import { hatirlaticiGirdisi, hatirlaticiKur, odulIpucu } from '../sk/ekranlar/gunlukDonus/hatirlatici';
import {
  OTOMATIK_GOSTERIM_ANAHTARI,
  PATLAMA_MS,
  TACLANAN_SERI_ANAHTARI,
  tacKarari,
  type GunlukTac,
} from '../sk/ekranlar/gunlukDonus/kurallar';

/** iOS Return Tenure Ledger anahtarları (`DailyReturnViewModel.ledgerKey/ledgerSeededKey`). */
export const DEFTER_ANAHTARI = 'dailyReturnLifetimeCount';
export const DEFTER_TOHUM_ANAHTARI = 'dailyReturnLifetimeSeeded';
/** iOS: patlama referansı 1.4 sn + pay sonra temizlenir (boş tik yok). */
export const PATLAMA_TEMIZLIK_MS = PATLAMA_MS + 400;
/** iOS denetim fix'i: bekleyen sunum 60 sn'den bayatsa düşer. */
export const BEKLEYEN_SUNUM_MS = 60_000;

const yaz = (anahtar: string, deger: string) => {
  AsyncStorage.setItem(anahtar, deger).catch(() => undefined);
};
const isoMs = (iso: string | undefined): number | undefined => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? undefined : t;
};

/** iOS `fetchIfStale` eşiği (sn). */
export const DONUS_BAYATLIK_MS = 60_000;

/**
 * iOS `ErrorMapper.toAppError(error).localizedDescription` sırası: tablo konuşuyorsa
 * tablo (oyuncunun dilinde), konuşmuyorsa sunucunun mesajı, o da yoksa anahtar.
 */
export const donusHataMetni = (h: GunlukDonusHatasi): string => {
  const cevir = (anahtar: string, yedek?: string) =>
    i18next.exists?.(anahtar) ? i18next.t(anahtar) : yedek && yedek.length > 0 ? yedek : anahtar;
  if (h.durum === undefined) return h.mesaj === 'decode' ? cevir('errors.backend.unknown') : cevir('errors.auth.network', h.mesaj);
  return cevir(toAppError({ status: h.durum, code: h.kod, message: h.mesaj }).key, h.mesaj);
};

/** iOS `.gameActionPerformed` → cüzdan/envanter yeniden okunur (sahne kapanışında). */
const cuzdaniBayatlat = () => {
  queryClient.invalidateQueries({ queryKey: ['wallet'] });
  queryClient.invalidateQueries({ queryKey: ['user-items'] });
};

/**
 * iOS `playClaimCeremony(day:milestone:)` — temel ses her toplamada (kuşanılan doktrin
 * sting'i; RN'de kuşanma yok → iOS `.none` dalı `.win`) + kilometre taşı kademesi.
 */
const toren = (day: number, milestone: boolean) => {
  fx.eylem('win', 'success');
  if (!milestone) return;
  switch (day) {
    case 28:
      setTimeout(() => fx.eylem('equipPrimal', 'heavy'), 200);
      setTimeout(() => fx.his('success'), 550);
      setTimeout(() => fx.his('heavy'), 850);
      break;
    case 21:
      setTimeout(() => fx.eylem('equipAncient', 'heavy'), 180);
      break;
    default: // 7, 14
      setTimeout(() => fx.eylem('equipParagon', 'medium'), 150);
  }
};

/** iOS `apply(claimResult:)` — tahsil cevabı otoritedir; ev yerinde güncellenir. */
const uygula = (home: GunlukDonusEv | undefined, r: GunlukDonusTahsil): GunlukDonusEv | undefined => {
  if (!home) return home;
  return {
    available: home.available,
    serverNow: r.serverNow,
    today: {
      dateKey: home.today?.dateKey ?? '',
      cycleDay: r.day,
      claimable: false,
      claimed: true,
      nextClaimAt: r.nextClaimAt,
      ...(home.today?.rewardEligible !== undefined ? { rewardEligible: home.today.rewardEligible } : {}),
    },
    streak: r.streak,
    ...(home.track ? { track: home.track.map(t => (t.day === r.day ? { ...t, state: 'claimed' } : t)) } : {}),
  };
};

type GunlukDonusDurumu = {
  home: GunlukDonusEv | undefined;
  sahneAcik: boolean;
  tahsilEdiliyor: boolean;
  hataMesaji: string | undefined;
  /** Sahne-içi tek atış kutlama hedefi (hücre + patlama şiddeti). */
  justClaimedDay: number | undefined;
  /** Altın patlamasının zaman referansı (ms); 1.8 sn sonra temizlenir. */
  claimedAt: number | undefined;
  /** iOS `serverOffset` — sunucu saati − cihaz saati (ms). Sayaç yalnız KOZMETİK. */
  sunucuFarki: number;
  /** Return Tenure Ledger — sunucu onaylı toplam dönüş (alt sınır, yalnız artar). */
  omurBoyuDonus: number;
  defterTohumlu: boolean;
  /** En yüksek taçlanmış seri (`dailyReturnCrownedStreak`). */
  taclananSeri: number;
  /** Son otomatik gösterilen SUNUCU günü (`dailyReturnAutoShownDay`). */
  otomatikGosterilen: string;
  bekleyenTac: GunlukTac | undefined;
  bekleyenSunum: { kaynak: string; an: number } | undefined;
  /** Kalıcı kayıtlar okundu mu (otomatik açılış okunmadan karar vermez). */
  kayitlarOkundu: boolean;
  kayitlariOku: () => Promise<void>;
  gosterimiYaz: (dateKey: string) => void;
  kalanSaniye: (simdi?: number) => number | undefined;
  refetchIfDayRolled: (simdi?: number) => void;
  /** KARAR 36 bağlama sheet'i (iOS `.presentAccountLink`, kaynak "daily_return"). */
  hesapBaglaAcik: boolean;
  sonOkuma: number | undefined;
  fetchIfStale: () => void;
  fetch: () => Promise<void>;
  sunumIste: (kaynak: string) => void;
  sahneyiKapat: () => void;
  claim: () => Promise<void>;
  /**
   * iOS `rescheduleReturnReminderFromCurrentState` — bugün alındıysa tek atış hatırlatıcıyı
   * mevcut evden yeniden kurar (anahtar açıkken). Ayarlar anahtarı açınca ve uygulama
   * açılışında çağrılır.
   */
  hatirlaticiYenidenPlanla: () => void;
  hesapBaglaAc: () => void;
  hesapBaglaKapat: () => void;
};

let okumaSirasi = 0;
/**
 * Uygulama açılışında ilk taze okumadan sonra BİR kez yeniden planla. iOS'ta bekleyen
 * bildirim kalıcıdır; Android'de "zorla durdur" alarmları siler — açılış onu geri kurar
 * (aynı kimlik = tek slot, çift bildirim yok).
 */
let acilisPlani = false;

/**
 * iOS `recordConfirmedReturn` — tohum yoksa (okumadan önce toplanmış nadir yol) güvenli
 * taban `current - 1` (toplama sonrası seri bugünü içerir), sonra +1.
 */
const donusuKaydet = (yeniSeri: number) => {
  const d = useGunlukDonus.getState();
  let n = d.omurBoyuDonus;
  if (!d.defterTohumlu) {
    n = Math.max(0, yeniSeri - 1);
    yaz(DEFTER_TOHUM_ANAHTARI, 'true');
  }
  useGunlukDonus.setState({ omurBoyuDonus: n + 1, defterTohumlu: true });
  yaz(DEFTER_ANAHTARI, String(n + 1));
};

export const useGunlukDonus = create<GunlukDonusDurumu>((set, get) => ({
  home: undefined,
  sahneAcik: false,
  tahsilEdiliyor: false,
  hataMesaji: undefined,
  justClaimedDay: undefined,
  hesapBaglaAcik: false,
  sonOkuma: undefined,
  claimedAt: undefined,
  sunucuFarki: 0,
  omurBoyuDonus: 0,
  defterTohumlu: false,
  taclananSeri: 0,
  otomatikGosterilen: '',
  bekleyenTac: undefined,
  bekleyenSunum: undefined,
  kayitlarOkundu: false,

  kayitlariOku: async () => {
    try {
      const [n, tohum, tac, gun] = await Promise.all(
        [DEFTER_ANAHTARI, DEFTER_TOHUM_ANAHTARI, TACLANAN_SERI_ANAHTARI, OTOMATIK_GOSTERIM_ANAHTARI].map(k => AsyncStorage.getItem(k)),
      );
      set({
        omurBoyuDonus: Number(n) || 0,
        defterTohumlu: tohum === 'true',
        taclananSeri: Number(tac) || 0,
        otomatikGosterilen: gun ?? '',
      });
    } catch {
      // Okunamayan kayıt sıfır sayılır (iOS `UserDefaults` varsayılanı) — uydurma yok.
    }
    set({ kayitlarOkundu: true });
  },

  gosterimiYaz: dateKey => {
    set({ otomatikGosterilen: dateKey });
    yaz(OTOMATIK_GOSTERIM_ANAHTARI, dateKey);
  },

  // iOS `secondsUntilNextClaim` — sunucu saatine göre; claimability bundan OKUNMAZ.
  kalanSaniye: (simdi = Date.now()) => {
    const hedef = isoMs(get().home?.today?.nextClaimAt);
    return hedef === undefined ? undefined : Math.max(0, (hedef - (simdi + get().sunucuFarki)) / 1000);
  },

  // iOS `refetchIfDayRolled` — gün UTC'de devrildiyse taze oku; devrilme yoksa no-op.
  refetchIfDayRolled: (simdi = Date.now()) => {
    const kalan = get().kalanSaniye(simdi);
    if (kalan === undefined || kalan > 0) return;
    get().fetch().catch(() => undefined);
  },

  fetchIfStale: () => {
    const son = get().sonOkuma;
    if (son !== undefined && Date.now() - son < DONUS_BAYATLIK_MS) return;
    get().fetch().catch(() => undefined);
  },

  fetch: async () => {
    set({ sonOkuma: Date.now() });
    const sira = ++okumaSirasi;
    const r = await gunlukDonusEvOku();
    // Geç dönen eski yanıt yenisini ezmez.
    if (sira !== okumaSirasi) return;
    // Sessiz düş — Daily Return kritik yol değil; son okunan (ya da hiç) kalır.
    if (r.tur === 'tamam') set({ home: r.veri });
    if (r.tur !== 'tamam') return;
    const sunucu = isoMs(r.veri.serverNow);
    if (sunucu !== undefined) set({ sunucuFarki: sunucu - Date.now() });
    if (!acilisPlani) {
      acilisPlani = true;
      get().hatirlaticiYenidenPlanla();
    }
    // BİRİKİM — ilk gözlemde defter gerçek seri TABANIYLA tohumlanır (veteran oyuncuya
    // "1. dönüş" gösterilmez); veri yoksa tohum yok.
    const seri = r.veri.streak;
    if (!get().defterTohumlu && seri && get().kayitlarOkundu) {
      const taban = Math.max(seri.current, seri.longest);
      set({ omurBoyuDonus: taban, defterTohumlu: true });
      yaz(DEFTER_ANAHTARI, String(taban));
      yaz(DEFTER_TOHUM_ANAHTARI, 'true');
    }
    // Bekleyen sunum (ev yokken istenen) — 60 sn'den bayatsa düşer.
    const b = get().bekleyenSunum;
    if (b) {
      set({ bekleyenSunum: undefined });
      if (Date.now() - b.an <= BEKLEYEN_SUNUM_MS) get().sunumIste(b.kaynak);
    }
  },

  // iOS `requestPresentation(source:)` — ev yoksa kaynak saklanır + okunur; available
  // kapılı. ELLE yol (kart/bildirim) yalnız GERÇEK engelleyicilere tabi (iOS: Omegatsu +
  // coachmark; RN'de ikisi de yok → kapı boş); OTOMATİK yol sessizlik ister.
  sunumIste: kaynak => {
    const home = get().home;
    if (!home) {
      set({ bekleyenSunum: { kaynak, an: Date.now() } });
      get().fetch().catch(() => undefined);
      return;
    }
    if (!home.available || get().sahneAcik) return;
    const elle = kaynak === 'activity_card' || kaynak === 'notif';
    if (!elle && !otomatikSessiz()) return;
    set({ sahneAcik: true, hataMesaji: undefined });
    fx.eylem('login', 'light');
  },

  sahneyiKapat: () => {
    if (!get().sahneAcik) return;
    set({ sahneAcik: false, justClaimedDay: undefined, claimedAt: undefined });
    fx.his('light');
    cuzdaniBayatlat();
    // MONEY IN — bekleyen TEK taç sahne KAPANINCA (sahne-içi patlamayla çakışmaz);
    // seri tacıysa en yüksek taçlanan yazılır. RN'nin küresel tören katmanı `SkTorenHost`.
    const tac = get().bekleyenTac;
    if (!tac) return;
    set({ bekleyenTac: undefined });
    if (tac.seriKoruma !== undefined) {
      set({ taclananSeri: tac.seriKoruma });
      yaz(TACLANAN_SERI_ANAHTARI, String(tac.seriKoruma));
    }
    setTimeout(() => {
      useTorenKuyrugu.getState().ekle({
        id: `daily-return-crown-${tac.seriKoruma ?? 'circle'}-${get().home?.today?.dateKey ?? ''}`,
        ust: dT('daily.header.plain'),
        baslik: tac.baslik,
        aciklama: tac.alt,
        glif: 'crown.fill',
        // Kuşanılan doktrin RN'de yok → iOS `wornHex ?? brandAmberHex` dalı.
        renk: { rol: 'amber' },
        kilometreTasi: tac.rank >= 2,
      });
    }, 400);
  },

  claim: async () => {
    if (get().tahsilEdiliyor || !donusToplanabilir(get().home?.today)) return;
    set({ tahsilEdiliyor: true, hataMesaji: undefined });
    const r = await gunlukDonusTopla();
    set({ tahsilEdiliyor: false });
    if (r.tur === 'hata') {
      set({ hataMesaji: donusHataMetni(r.hata) });
      fx.eylem('error', 'uyari');
      // Misafir köprüsü — kapı bağlama sayfasına İLERLETİR.
      if (r.hata.durum === 403 && r.hata.kod === 'ACCOUNT_LINK_REQUIRED') set({ hesapBaglaAcik: true });
      return;
    }
    if (r.veri.claimed) {
      const an = Date.now();
      set({ justClaimedDay: r.veri.day, claimedAt: an });
      // Return Tenure Ledger — SUNUCU ONAYLI dönüş +1 (yalnız bu dal; zaten alındı girmez).
      donusuKaydet(r.veri.streak.current);
      setTimeout(() => {
        if (get().claimedAt === an) set({ claimedAt: undefined });
      }, PATLAMA_TEMIZLIK_MS);
      toren(r.veri.day, r.veri.milestone);
      // Daily Return reset hatırlatıcısı (iOS `apply`): tetik GERÇEK UTC reset, gövde sunucu
      // gerçeğinden; anahtar kapılı, izin yoksa sessiz; tek slot her claim'de tazelenir.
      hatirlaticiKur({
        nextClaimAt: r.veri.nextClaimAt,
        streakCurrent: r.veri.streak.current,
        nextCycleDay: r.veri.nextCycleDay,
        rewardHint: odulIpucu(get().home, r.veri.nextCycleDay),
      });
      const tac = tacKarari(r.veri.streak.current, get().taclananSeri, r.veri.day, r.veri.milestone);
      if (tac) set({ bekleyenTac: tac });
    } else {
      // alreadyClaimed — yarış/yeniden deneme; hata değil, sessiz nötr onay.
      fx.eylem('step', 'light');
    }
    const sunucu = isoMs(r.veri.serverNow);
    if (sunucu !== undefined) set({ sunucuFarki: sunucu - Date.now() });
    set({ home: uygula(get().home, r.veri) });
  },

  hatirlaticiYenidenPlanla: () => {
    const g = hatirlaticiGirdisi(get().home);
    if (g) hatirlaticiKur(g);
  },

  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
}));
