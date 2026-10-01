/**
 * DM GELEN KUTUSU deposu (A-14) — iOS `DmInboxViewModel.shared`.
 *
 * TEK KOPYA: liste ve (ileride) rozet AYNI gerçeği okur. Kabuğun üst çubuğu
 * DM sayısını okumak isterse `useGelenKutusu(s => toplamOkunmamis(s.sohbetler))`
 * — ikinci bir istek ya da ikinci bir sayaç doğmaz.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: iOS çekim düşünce listeyi boşaltıp "henüz sohbet yok"
 *   diyor; bu, bağlantı sorununu "kimse yazmadı" diye söylemek olur. Burada
 *   son bilinen liste KALIR ve `okunamadi` bayrağı OFFLINE satırını açar
 *   (plan §0.3: bağlantı yoksa OFFLINE dürüstçe — DURUM bulgusu).
 */
import { create } from 'zustand';
import { canliDmIsle, okunduYerel, type DmSohbeti, type SohbetMesaji } from './cekirdek';
import { dmSohbetleriniGetir, okunduImle } from './servis';

type GelenKutusu = {
  sohbetler: DmSohbeti[];
  /** En az bir çekim sonuçlandı (boş liste ancak o zaman "boş" demektir). */
  yuklendi: boolean;
  yukleniyor: boolean;
  /** Son çekim düştü — liste son bilinen hâl, OFFLINE satırı görünür. */
  okunamadi: boolean;
  /** Açık DM sohbeti — o kanalın sayacı ARTMAZ (oyuncu o an okuyor). */
  acikKanal: string | null;
  yenile: () => Promise<void>;
  canliMesaj: (m: SohbetMesaji) => void;
  okundu: (peerId: string) => void;
  sohbetAcildi: (kanal: string | null) => void;
  sifirla: () => void;
};

const BASLANGIC = { sohbetler: [], yuklendi: false, yukleniyor: false, okunamadi: false, acikKanal: null };

export const useGelenKutusu = create<GelenKutusu>((set, get) => ({
  ...BASLANGIC,

  yenile: async () => {
    if (get().yukleniyor) return; // aynı anda ikinci istek yok
    set({ yukleniyor: true });
    const s = await dmSohbetleriniGetir();
    if (s.ok) set({ sohbetler: s.veri, yuklendi: true, yukleniyor: false, okunamadi: false });
    else set({ yuklendi: true, yukleniyor: false, okunamadi: true });
  },

  canliMesaj: m => {
    const { liste, bilinmeyen } = canliDmIsle(get().sohbetler, m, get().acikKanal);
    // Bilinmeyen kanal: eş adını ve gerçek sayacı BİLMİYORUZ → sunucuya sor.
    if (bilinmeyen) get().yenile();
    else if (liste !== get().sohbetler) set({ sohbetler: liste });
  },

  okundu: peerId => {
    set({ sohbetler: okunduYerel(get().sohbetler, peerId) });
    // Ateşle-unut: im sunucuda ileri gider, geri gitmez; düşerse sonraki çekim gerçeği yazar.
    okunduImle(peerId);
  },

  sohbetAcildi: kanal => set({ acikKanal: kanal }),

  sifirla: () => set(BASLANGIC),
}));
