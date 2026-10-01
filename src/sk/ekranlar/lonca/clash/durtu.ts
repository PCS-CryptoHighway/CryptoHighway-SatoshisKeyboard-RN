/**
 * `clash:changed` DÜRTÜSÜ — iOS `ClashViewModel.durtuGeldi` aynası (A-20).
 *
 * 🔴 BİR DÜRTMEDİR, YÜKLEME DEĞİL (Server `clash.socket.ts`): kart, slot, güç
 * TAŞIMAZ. İstemci yalnız hangi sorguların bayatladığını bilir ve onları
 * REST'ten yeniden okutur. Sebebe göre "kısayol" yazılmaz (sunucunun
 * gerçeğini tahmin etmek olurdu) — tek istisna `matched`: lobi maça geçer.
 *
 * 🔴 VE YOKLAMA YOK: dürtü gelince okunur, gelmezse okunmaz. Kuyruktaki
 * 10 sn yedek ayrı bir gerekçeyle `useClash.ts`te yazılı.
 *
 * Mesaj seti A-2'nin (`providers/WebSocketProvider/mesajSeti.ts`); burada
 * yalnız OKUNUR.
 */
import type { WSMessageIn } from '../../../../providers/WebSocketProvider/types';
import type { ClashDurtu } from '../servis/tipler';

export const CLASH_WS_TIPI = 'clash:changed';

export const CLASH_ANAHTAR = {
  kok: ['lonca', 'clash'] as const,
  kartlar: ['lonca', 'clash', 'kartlar'] as const,
  kuyruk: ['lonca', 'clash', 'kuyruk'] as const,
  liste: ['lonca', 'clash', 'liste'] as const,
  siralama: ['lonca', 'clash', 'siralama'] as const,
  mac: (id: string) => ['lonca', 'clash', 'mac', id] as const,
};

type Sorgular = {
  invalidateQueries: (f: { queryKey: readonly unknown[] }) => unknown;
  setQueryData: (k: readonly unknown[], v: unknown) => unknown;
};

/** Yükten yalnız sır olmayan iki alan okunur; biçim bozuksa dürtü yok sayılır. */
export const durtuOku = (mesaj: WSMessageIn): Pick<ClashDurtu, 'clashId' | 'reason'> | null => {
  if (mesaj.type !== CLASH_WS_TIPI) return null;
  const p = mesaj.payload as Partial<ClashDurtu> | undefined;
  if (!p || typeof p.clashId !== 'string' || typeof p.reason !== 'string') return null;
  return { clashId: p.clashId, reason: p.reason };
};

/**
 * Dürtüyü işler. `eslesti` verilmişse (lobi) `matched` onu çağırır ve kuyruk
 * "değil" olur; her dürtüde o maçın görünümü ve açık maç listesi bayatlar.
 * Görünümü açık olmayan maçın sorgusu yalnız BAYAT işaretlenir (react-query
 * gözlemcisi olmayan sorguyu çekmez) — iOS "izlemediğimiz maç ekranı
 * değiştirmez" kuralının aynısı.
 */
export const clashDurtusunuIsle = (
  mesaj: WSMessageIn,
  sorgular: Sorgular,
  eslesti?: (clashId: string) => void,
): boolean => {
  const d = durtuOku(mesaj);
  if (!d) return false;
  if (d.reason === 'matched') {
    sorgular.setQueryData(CLASH_ANAHTAR.kuyruk, { inQueue: false });
    eslesti?.(d.clashId);
    sorgular.invalidateQueries({ queryKey: CLASH_ANAHTAR.liste });
    return true;
  }
  sorgular.invalidateQueries({ queryKey: CLASH_ANAHTAR.mac(d.clashId) });
  sorgular.invalidateQueries({ queryKey: CLASH_ANAHTAR.liste });
  return true;
};
