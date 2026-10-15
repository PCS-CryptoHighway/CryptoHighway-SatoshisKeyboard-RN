/**
 * D7 (KARAR 67) — uyuyan rozet pasifi için istemci toast'ı, İLK DORMANT
 * görüşte bir kez. İşaret cihazda (`AsyncStorage`), oyuncu + eşya başına;
 * pasif uyanınca silinir, sonraki uyku yeniden haber verir. Zil kaydı ve push
 * SUNUCUDAN gelir (şablon `lfa_badge_passive_dormant`); bildirim merkezi
 * sunucu başlığını/gövdesini aynen çizer — burada çift kayıt yok.
 *
 * Aynı ekranda iki bileşen aynı anda bakarsa (Activity + LFA Badge) bellek
 * kilidi ikinci toast'ı keser.
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from 'i18next';
import { SheetAPI } from '../../store/sheetStore';
import { useAuthStore } from '../../store/authStore';
import { AktifRozet, esyaAdi, pasifAdi, pasifDurumu, uykuIsaretAnahtari, uykuKarari } from './rozetPasif';

const islenen = new Set<string>();

export const pasifUykusunuIsle = async (
  uid: string,
  rozet: AktifRozet | null | undefined,
  ad?: string | null,
): Promise<void> => {
  if (!rozet) return;
  const anahtar = uykuIsaretAnahtari(uid, rozet.itemCode);
  if (islenen.has(anahtar)) return;
  islenen.add(anahtar);
  try {
    const gosterildi = (await AsyncStorage.getItem(anahtar)) !== null;
    const karar = uykuKarari(pasifDurumu(rozet), gosterildi);
    if (karar === 'goster') {
      await AsyncStorage.setItem(anahtar, '1');
      SheetAPI.open(
        'notice',
        {
          title: i18next.t('lfa.passive.asleep.toastTitle'),
          message: i18next.t('lfa.passive.asleep.toastBody', { item: esyaAdi(rozet.itemCode, pasifAdi(rozet, ad)) }),
          autoDismissMs: 4000,
        },
        { allowBackdropClose: true },
      );
    } else if (karar === 'sil') {
      await AsyncStorage.removeItem(anahtar);
    }
  } catch {
    // Depolama yoksa toast atlanır; zil sunucudan yine gelir.
  } finally {
    islenen.delete(anahtar);
  }
};

/** `ad`: eşyanın sunucu adı (`esyaAdiBul`; KARAR 105) — yoksa kod olduğu gibi. */
export const usePasifUykuBildirimi = (rozet: AktifRozet | null | undefined, ad?: string | null): void => {
  const uid = useAuthStore(s => s.user?.uid);
  const itemCode = rozet?.itemCode;
  const durum = pasifDurumu(rozet);
  useEffect(() => {
    if (uid && rozet) pasifUykusunuIsle(uid, rozet, ad);
    // Yalnız eşya ya da durum değişince yeniden bakılır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, itemCode, durum]);
};
