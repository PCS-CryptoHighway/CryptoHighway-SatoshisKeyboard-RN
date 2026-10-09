/**
 * Oyuncunun sunucudaki adı (handle) — iOS `authVM.user?.username` karşılığı.
 * Kaynak `/users/:id` (`getProfile`); okunamazsa `null` — ad uydurulmaz. Kimlik
 * sahnesi ve First Strike tablosunun kendi satırı (KARAR 88 c) aynı kaynağı okur.
 */
import { useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { getProfile } from '../../../services/profile/profile.service';

export const useKullaniciAdi = (): string | null => {
  const uid = useAuthStore(s => s.user?.uid);
  const [ad, setAd] = useState<string | null>(null);
  useEffect(() => {
    if (!uid) return;
    let canli = true;
    getProfile(uid)
      .then(p => {
        if (canli) setAd((p as { data?: { username?: string } })?.data?.username ?? null);
      })
      .catch(() => {});
    return () => {
      canli = false;
    };
  }, [uid]);
  return ad;
};
