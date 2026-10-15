/**
 * LFA Laser hasat kancaları (RN Blok 340 · KARAR 112). Önizleme soğuk açılışta okunur (Server'ın önizlemeyi
 * kurma gerekçesi: ekran tıklamadan önce sayıyı göstersin). Okunamadı → `{ tur: 'hata' }` veri olarak döner
 * (react-query hatası değil): kart OFFLINE çizer, yerel sayı göstermez.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { fx } from '../../sk/fx/fx';
import { tycoonOnizleOku, tycoonTopla } from '../../services/tycoon/tycoon.service';

export const tycoonOnizlemeAnahtari = (uid: string | undefined) => ['tycoon', 'preview', uid] as const;

export const useTycoonOnizleme = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: tycoonOnizlemeAnahtari(uid),
    queryFn: tycoonOnizleOku,
    enabled: !!uid,
    staleTime: 1000 * 30,
  });
};

/**
 * Hasat — Server tek kapı (`POST /v3/tycoon/overload`). Kutlama YALNIZ `claimed:true` ve Server
 * tutarıyla (KARAR 73: meyve hesaba geçmeden kutlama yok); iOS `SFXManager.playEnhanced(.harvest,
 * haptic: .successPop)` + `TycoonViewModel` claimed dalı `.success, haptic: .successPop`; iOS hata dalı haptiksiz). Başarıda cüzdan ve önizleme tazelenir. Sonuç (403 dahil) veri olarak döner;
 * çağıran 403 `ACCOUNT_LINK_REQUIRED`ı bağlama yoluna çevirir.
 */
export const useTycoonHasat = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tycoonTopla,
    onSuccess: sonuc => {
      if (sonuc.tur === 'tamam' && sonuc.veri.claimed) {
        fx.eylem('harvest', 'success');
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
      }
      queryClient.invalidateQueries({ queryKey: tycoonOnizlemeAnahtari(uid) });
    },
  });
};
