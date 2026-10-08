/**
 * SK STREAK sayfasının durumu (sk-rn-sk-streak; iOS 9a1a34fe `SKIlerlemeServisi.ortak`).
 *
 * İki uç birlikte okunur (`/sk/streak` + `/sk/path`); yoklama döngüsü YOK: açılış, odağa
 * gelme, çek-yenile ve claim/replay sonrası. Önceki cevap varsa yeni cevap gelene dek
 * kalır; yarışta yalnız son okuma yazar. Okunmadı = `soruluyor`/`offline`/`kapali` —
 * sıfır uydurulmaz (ekran "—" basar).
 *
 * CLAIM başarısı (iOS `SKStreakKoku.talepEt`): gold ve seri yüzeyleri aynı anda tazelenir —
 * cüzdan + gold kalemi + üst çubuk 🔥 sayacı + SK cüzdanı sorguları bayatlatılır.
 * 409 ACCOUNT_REQUIRED → ödül duvarı (`hesapBaglaAc` KARAR 36 bağlama sheet'i).
 */
import { create } from 'zustand';
import {
  denemeTekrarla,
  seriOku,
  seriTalepEt,
  yolOku,
  type IlerlemeHali,
  type SeriDurumu,
  type SeriTalebi,
  type TalepHatasi,
  type YolDurumu,
} from '../services/skIlerleme/skIlerleme.service';
import { queryClient } from '../providers/QueryProvider';
import { SERI_ANAHTARI, SK_CUZDAN_ANAHTARI } from '../sk/kabuk/ustBarOzeti';
import { fx } from '../sk/fx/fx';

type SkIlerlemeDurumu = {
  seri: IlerlemeHali<SeriDurumu>;
  yol: IlerlemeHali<YolDurumu>;
  talepSuruyor: boolean;
  talepHatasi: TalepHatasi | undefined;
  /** Son başarılı claim — kutlama yalnız bu cevaptaki taşlarda. */
  sonTalep: SeriTalebi | undefined;
  tekrarSuruyor: boolean;
  tekrarHatasi: TalepHatasi | undefined;
  /** KARAR 36 bağlama sheet'i (iOS `SKOdulDuvari(kaynak: "streak")`). */
  hesapBaglaAcik: boolean;
  yenile: () => Promise<void>;
  talepEt: () => Promise<boolean>;
  tekrarla: (kademe: string) => Promise<boolean>;
  hesapBaglaAc: () => void;
  hesapBaglaKapat: () => void;
};

let okumaSirasi = 0;

const yuzeyleriTazele = () => {
  for (const k of ['wallet', 'user-items', 'user-item-by-code', SERI_ANAHTARI, SK_CUZDAN_ANAHTARI]) {
    queryClient.invalidateQueries({ queryKey: [k] });
  }
};

export const useSkIlerleme = create<SkIlerlemeDurumu>((set, get) => ({
  seri: { tur: 'soruluyor' },
  yol: { tur: 'soruluyor' },
  talepSuruyor: false,
  talepHatasi: undefined,
  sonTalep: undefined,
  tekrarSuruyor: false,
  tekrarHatasi: undefined,
  hesapBaglaAcik: false,

  yenile: async () => {
    const sira = ++okumaSirasi;
    const [seri, yol] = await Promise.all([seriOku(), yolOku()]);
    if (sira !== okumaSirasi) return;
    set({ seri, yol });
  },

  talepEt: async () => {
    const s = get().seri;
    if (s.tur !== 'hazir' || get().talepSuruyor) return false;
    set({ talepSuruyor: true, talepHatasi: undefined });
    const sonuc = await seriTalepEt(s.veri.claimDay);
    if (sonuc.tur === 'hata') {
      set({ talepSuruyor: false, talepHatasi: sonuc.hata });
      return false;
    }
    // iOS SKStreakKoku.talepEt: hata haptiksiz (`guard … else { return }`), başarı play(.success, haptic: .medium).
    fx.sistem('success', 'medium');
    set({ sonTalep: sonuc.veri });
    yuzeyleriTazele();
    await get().yenile();
    set({ talepSuruyor: false });
    return true;
  },

  tekrarla: async kademe => {
    if (get().tekrarSuruyor) return false;
    set({ tekrarSuruyor: true, tekrarHatasi: undefined });
    const sonuc = await denemeTekrarla(kademe);
    if (sonuc.tur === 'hata') {
      set({ tekrarSuruyor: false, tekrarHatasi: sonuc.hata });
      return false;
    }
    await get().yenile();
    set({ tekrarSuruyor: false });
    return true;
  },

  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
}));
