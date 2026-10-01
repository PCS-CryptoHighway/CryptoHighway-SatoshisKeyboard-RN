/**
 * ENVANTER OKUMASI — SICIL ve PROOF SKINS'in ortak kaynağı (A-17).
 * iOS `UserViewModel.getUserItems` → `UserRepository.fetchUserItemsFirstPage`
 * → `UserService.getUserItems` zincirinin aynası.
 *
 *   GET /users/:id/items?limit=100[&cursor=…]   (Server `user.item.route.ts:42`)
 *
 * ═══ SAYFA YÜRÜYÜŞÜ (iOS `sayfalariYuru`, 2026-09-13 dersi) ═════════════
 * İlk sayfa tek başına yetmez: 100'den çok satırı olan oyuncunun gerisi hiç
 * okunmuyordu. Durma ölçütü İMLEÇ DEĞİL SAYFA BOYUDUR — sunucu
 * (`cursor-helper.ts`) son sayfada da imleç döndürür; güvenilir sinyal
 * "gelen satır < istenen". Üst sınır 50 sayfa (sonsuz döngüye karşı, hedef değil).
 *
 * Kimlik `useAuthStore`dan (iOS `FirebaseAuthService.currentUser.uid`).
 * Okuma HESABA BAĞLIDIR: başka bir hesabın envanteri ekrana düşmez.
 */
import { apiClient } from '../../../../services/apiClient';
import { useAuthStore } from '../../../../store/authStore';
import { defterDeposu } from '../ortak/depo';
import { hataCumlesi, oku, type Okuma } from '../ortak/okuma';
import { esyaCoz, esyaSayfasiMi, type KullaniciEsyasi } from './envanter';

/** iOS `getUserItems(... limit: 100 ...)` (sunucu tavanı da 100). */
export const ENVANTER_SAYFA_BOYU = 100;
/** iOS `UserRepository.envanterSayfaTavani`. */
export const ENVANTER_SAYFA_TAVANI = 50;

export type EnvanterOkumasi = { uid: string; esyalar: KullaniciEsyasi[] };

export const envanterOku = async (): Promise<Okuma<EnvanterOkumasi>> => {
  const uid = useAuthStore.getState().user?.uid;
  // iOS: `errorMessage = "User not logged in"` — oturumsuz okuma "boş envanter" DEĞİLDİR.
  if (!uid) return { hata: hataCumlesi({ message: 'User not logged in' }) };
  const esyalar: KullaniciEsyasi[] = [];
  let imlec: string | undefined;
  for (let sayfa = 0; sayfa < ENVANTER_SAYFA_TAVANI; sayfa++) {
    let sonraki: string | undefined;
    const params = imlec ? { limit: ENVANTER_SAYFA_BOYU, cursor: imlec } : { limit: ENVANTER_SAYFA_BOYU };
    const o = await oku(
      apiClient.get<unknown[]>(`/users/${uid}/items`, { params }).then(c => {
        sonraki = c.cursor;
        return c;
      }),
      esyaSayfasiMi,
    );
    // Yarım okuma tam okuma gibi görünmez: bir sayfa düşerse okuma düşer.
    if (o.hata !== undefined) return o;
    for (const s of o.veri) esyalar.push(esyaCoz(s as Record<string, unknown>));
    if (o.veri.length < ENVANTER_SAYFA_BOYU || !sonraki) break;
    imlec = sonraki;
  }
  return { veri: { uid, esyalar } };
};

export const useEnvanterDeposu = defterDeposu(envanterOku);

/** iOS `okuIfStale` (60 sn) — hesap değiştiyse pencere beklenmez. */
export const envanterOkuIfStale = () => {
  const d = useEnvanterDeposu.getState();
  const uid = useAuthStore.getState().user?.uid;
  if (d.veri && d.veri.uid !== uid) {
    d.sifirla();
    useEnvanterDeposu.getState().oku();
    return;
  }
  d.okuIfStale();
};

/** Ekranın okuduğu envanter: yalnız ŞİMDİKİ hesabınki; bilinmiyorsa `undefined` (boş DEĞİL). */
export const useEnvanter = (): KullaniciEsyasi[] | undefined => {
  const uid = useAuthStore(s => s.user?.uid);
  const veri = useEnvanterDeposu(s => s.veri);
  return veri && veri.uid === uid ? veri.esyalar : undefined;
};
