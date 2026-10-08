/**
 * Sezon ekranlarının KUTLAMA ve UYARI anları (A-19).
 *
 * iOS bu anları global sahnelere yollar (`.achievementUnlocked` →
 * `AchievementCelebrationOverlay`, `.purchaseAscension`, `.showInAppToast`).
 * RN'de o sahneler YOK (ölçüldü: `src/` içinde karşılığı 0); burada aynı anlar
 * ekran içi tek bir DUYURU şeridiyle söylenir — metin iOS'unkiyle aynı
 * anahtarlardan. Ses katmanı yok: RN'de SFX yöneticisi yok, yalnız haptik.
 *
 * Karar fonksiyonları SAFtır (jest ölçer): "ilk görüş SESSİZ tohum" kuralı —
 * mevcut oyuncu güncellemede 0→N sahte patlama görmez (iOS `checkTierUp`,
 * `checkPremiumUnlock`, `VIPViewModel.detectRankUp`).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { HisTuru } from '../../fx/fx';

export type DuyuruTonu = 'kutlama' | 'premium' | 'uyari';
/**
 * `his` olaydan gelir, tondan türetilmez (Blok 84): iOS haptiği tören
 * katmanında çalar — milestone/supernova `.heavy`, öteki kutlama
 * `.successPop`, uyarı `HapticManager.fire(.warning)`; ton yalnız renktir.
 */
export type Duyuru = { kimlik: string; ust?: string; baslik: string; govde: string; ton: DuyuruTonu; his: HisTuru };

type DuyuruDeposu = {
  duyuru?: Duyuru;
  goster: (d: Duyuru) => void;
  kapat: (kimlik?: string) => void;
};

/** Tek şerit: yeni duyuru eskisinin yerini alır (üst üste binme yok — iOS ses otoritesi kuralı). */
export const useSezonDuyurusu = create<DuyuruDeposu>(set => ({
  duyuru: undefined,
  goster: d => set({ duyuru: d }),
  kapat: kimlik => set(s => (kimlik && s.duyuru?.kimlik !== kimlik ? s : { duyuru: undefined })),
}));

export const duyur = (d: Duyuru) => useSezonDuyurusu.getState().goster(d);

// ── Saf kararlar ────────────────────────────────────────────────────────

export type TohumKarari<T> = { kutla: boolean; kaydet?: T };

/** iOS `checkTierUp`: ilk görüş sessiz tohum · yükseliş kutlanır · düşüş (sezon sıfırı) sessiz. */
export const kademeKarari = (gorulen: number | null, kademe: number): TohumKarari<number> => {
  if (gorulen === null) return { kutla: false, kaydet: kademe };
  if (kademe > gorulen) return { kutla: true, kaydet: kademe };
  return kademe !== gorulen ? { kutla: false, kaydet: kademe } : { kutla: false };
};

/** iOS `checkPremiumUnlock`: yalnız false→true anı kutlanır; değişim sessiz eşitlenir. */
export const premiumKarari = (gorulen: boolean | null, sahip: boolean): TohumKarari<boolean> => {
  if (gorulen === null) return { kutla: false, kaydet: sahip };
  if (sahip && !gorulen) return { kutla: true, kaydet: true };
  return gorulen !== sahip ? { kutla: false, kaydet: sahip } : { kutla: false };
};

/** iOS `detectRankUp`: her okumada yazılır; yalnız önceki varsa ve aşıldıysa kutlanır. */
export const vipKarari = (onceki: number | null, kademe: number | undefined): TohumKarari<number> => {
  if (kademe === undefined || kademe <= 0) return { kutla: false };
  return { kutla: onceki !== null && kademe > onceki, kaydet: kademe };
};

// ── Kalıcı hafıza (iOS UserDefaults anahtarlarıyla aynı adlar) ──────────

export const ANAHTAR = {
  gorulenKademe: (sezon: string) => `highwaySeenTier.${sezon}`,
  gorulenPremium: (sezon: string) => `highwaySeenPremium.${sezon}`,
  vipSonKademe: 'vip.lastKnownTier',
} as const;

export const sayiOku = async (anahtar: string): Promise<number | null> => {
  try {
    const v = await AsyncStorage.getItem(anahtar);
    if (v === null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
};

export const mantikOku = async (anahtar: string): Promise<boolean | null> => {
  try {
    const v = await AsyncStorage.getItem(anahtar);
    return v === null ? null : v === 'true';
  } catch {
    return null;
  }
};

export const yaz = async (anahtar: string, deger: number | boolean): Promise<void> => {
  try {
    await AsyncStorage.setItem(anahtar, String(deger));
  } catch {}
};
