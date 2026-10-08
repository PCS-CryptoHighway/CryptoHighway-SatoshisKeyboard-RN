/**
 * Live Event detay VM'i (A-19) — iOS `LiveEventDetailViewModel` (ekran başına).
 *
 * Detay + sıralama + kayıt REST'ten; sıralama ayrıca WS `liveEvents` konusundan
 * CANLI akar (`liveEvent:leaderboard`, sunucu 2 sn kısıtlı top-20). Bağlantı
 * yoksa REST'le çekilmiş tablo kalır — yeniden bağlanınca abonelik tazelenir.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useWebSocket } from '../../../providers/WebSocketProvider/WebSocketProvider';
import type { WebSocketContextType } from '../../../providers/WebSocketProvider/types';
import { useAuthStore } from '../../../store/authStore';
import { sT } from './dil';
import { duyur } from './kutlama';
import { cuzdaniTazele, useTakvimDeposu } from './depo';
import { etkinligeKatil, etkinlikDetayiGetir, siralamaGetir } from './servis';
import { canliSiralamaCoz, type EtkinlikDetayi, type EtkinlikSiralamasi } from './tipler';

/** Sağlayıcı dışında (test, önizleme) WS yok sayılır — REST yolu yine çalışır. */
const useWsBelki = (): WebSocketContextType | null => {
  try {
    return useWebSocket();
  } catch {
    return null;
  }
};

/** WS karesi bu etkinliğin mi → canlı tablo; değilse `null` (kendi etkinliğini süzer). */
export const canliKare = (
  mesaj: { type?: string; payload?: unknown },
  kod: string,
  benimUid: string | undefined,
): EtkinlikSiralamasi | null => {
  if (mesaj.type !== 'liveEvent:leaderboard') return null;
  try {
    const k = canliSiralamaCoz(mesaj.payload, benimUid);
    if (k.code !== kod) return null;
    const ben = k.entries.find(e => e.isMe);
    return { entries: k.entries, me: ben ? { rank: ben.rank, score: ben.score } : undefined };
  } catch {
    return null;
  }
};

export const useEtkinlikDetayi = (kod: string) => {
  const [detay, setDetay] = useState<EtkinlikDetayi>();
  const [siralama, setSiralama] = useState<EtkinlikSiralamasi>();
  const [yukleniyor, setYukleniyor] = useState(true);
  const [katiliyor, setKatiliyor] = useState(false);
  const canli = useRef(true);
  const ws = useWsBelki();
  const uid = useAuthStore(s => s.user?.uid);

  useEffect(() => {
    canli.current = true;
    return () => {
      canli.current = false;
    };
  }, []);

  const detayYukle = useCallback(async () => {
    const s = await etkinlikDetayiGetir(kod);
    if (!canli.current) return;
    if (!s.hata) setDetay(s.veri);
    setYukleniyor(false);
  }, [kod]);

  const siralamaYukle = useCallback(async () => {
    const s = await siralamaGetir(kod);
    if (canli.current && !s.hata) setSiralama(s.veri);
  }, [kod]);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    await Promise.all([detayYukle(), siralamaYukle()]);
  }, [detayYukle, siralamaYukle]);

  useEffect(() => {
    yukle().catch(() => undefined);
  }, [yukle]);

  // Canlı sıralama: bağlantı açıldıkça abone ol (sunucu kümesi eklemeli; yeniden bağlanınca tazelenir).
  const bagli = ws?.isConnected === true;
  useEffect(() => {
    if (!ws || !bagli) return;
    ws.sendMessage({ type: 'subscribe', payload: { topics: ['liveEvents'] } });
    const bitir = ws.subscribeMessages(m => {
      const tablo = canliKare(m, kod, uid);
      if (tablo && canli.current) setSiralama(tablo);
    });
    return bitir;
    // `ws` nesnesi her durum değişiminde yenilenir; abonelik bağlantıya ve koda bağlı.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagli, kod, uid]);

  const katil = useCallback(async () => {
    if (katiliyor) return;
    setKatiliyor(true);
    const s = await etkinligeKatil(kod);
    if (!canli.current) return;
    setKatiliyor(false);
    if (s.hata) {
      // Kayıt sessiz düşmez: kapı duruyor, tekrar dene.
      duyur({
        kimlik: `event-enroll-err-${kod}`,
        baslik: sT('event.err.title', "The arena gate didn't open"),
        govde: sT('event.err.body', ''),
        ton: 'uyari',
        his: 'uyari',
      });
      return;
    }
    if (s.veri.enrolled) {
      cuzdaniTazele();
      await yukle();
      // 30 sn kısıtını atla: takvim hemen tazelenir (katılım çipi yansısın).
      useTakvimDeposu.getState().getir().catch(() => undefined);
    }
  }, [katiliyor, kod, yukle]);

  return { detay, siralama, yukleniyor, katiliyor, yukle, siralamaYukle, katil };
};
