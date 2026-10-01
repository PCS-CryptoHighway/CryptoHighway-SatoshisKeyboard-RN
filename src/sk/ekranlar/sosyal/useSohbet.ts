/**
 * Sohbet kancaları (A-14) — iOS `ChatViewModel` (dünya) ve
 * `DirectMessageViewModel` (1:1) tek gövdede: aynı zarflar, aynı moderasyon
 * dili ("ikinci bir moderasyon dili doğmaz" — iOS notu). Fark yalnız kanal:
 *
 *   dünya → `chat:subscribe { channels: ['world'] }` · geçmiş `{ channel: 'world' }`
 *   DM    → `chat:subscribe { channels: [], dmPeers: [peerId] }` · geçmiş
 *           `{ channel: 'dm', peerId }` — ham `dm:` anahtarıyla abone OLUNMAZ
 *           (sunucu reddeder); anahtar `chat:history` cevabından ÖĞRENİLİR.
 *
 * WS sözleşmesi tek kaynak Server'dır (`wssOnline.ts` + `chat.socket.ts`);
 * tip adları `mesajSeti.ts`te, alanlar `sozlesme/server-sohbet.json`da ve
 * `__tests__/sk-sosyal/sozlesme.test.ts` ikisini eşler.
 *
 * iOS'tan BİLEREK farklı (DURUM bulguları):
 *  · Yeniden bağlanınca abonelik + geçmiş YENİDEN istenir (sunucu aboneliği
 *    sokete bağlı tutar; iOS yalnız `onAppear`da abone oluyor → kopmadan
 *    sonra canlı mesaj gelmez).
 *  · Onaylanan kendi mesajın listeye sunucunun kimliğiyle yazılır (sunucu
 *    gönderene yayınlamaz; iOS'ta ekran yeniden açılana dek görünmüyor).
 *  · DM taslağı da (dünya gibi) ONAYDA silinir; iOS DM'de gönderir göndermez
 *    siliyor ve ret (küfür, süre) yazılanı kaybettiriyor.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useWebSocket } from '../../../providers/WebSocketProvider/WebSocketProvider';
import type { WSMessageIn } from '../../../providers/WebSocketProvider/types';
import { useAuthStore } from '../../../store/authStore';
import {
  DUNYA_KANALI,
  GECMIS_SINIRI,
  bosMu,
  defterdenDus,
  deftereYaz,
  dmKanaliMi,
  gecmisCoz,
  gondereniDusur,
  gonderimCumlesi,
  mesajCoz,
  mesajEkle,
  onayliMesaj,
  restCumlesi,
  sonucCoz,
  taslakKirp,
  type Defter,
  type SohbetMesaji,
} from './cekirdek';
import { kullaniciyiEngelle, mesajiRaporla } from './servis';
import { sosyalT } from './dil';

export type SohbetHedefi = { tur: 'dunya' } | { tur: 'dm'; peerId: string };

export type Sohbet = {
  mesajlar: SohbetMesaji[];
  taslak: string;
  taslakDegisti: (metin: string) => void;
  /** Gönderim reddinin cümlesi (kırmızı satır). */
  gonderimHatasi: string | null;
  /** Rapor/engelle sonucu (bilgi satırı). */
  moderasyonSonucu: string | null;
  bagli: boolean;
  /** DM'de sunucunun bildirdiği anahtar; dünyada `world`. `null` = henüz BAĞLANMADIK. */
  kanal: string | null;
  benimId: string | null;
  gonderebilir: boolean;
  gonder: () => void;
  raporla: (m: SohbetMesaji) => Promise<void>;
  engelle: (senderId: string) => Promise<boolean>;
};

const ABONE_YUKU = (h: SohbetHedefi) =>
  h.tur === 'dunya' ? { channels: [DUNYA_KANALI] } : { channels: [] as string[], dmPeers: [h.peerId] };
const GECMIS_YUKU = (h: SohbetHedefi) =>
  h.tur === 'dunya'
    ? { channel: DUNYA_KANALI, limit: GECMIS_SINIRI }
    : { channel: 'dm', peerId: h.peerId, limit: GECMIS_SINIRI };

export const useSohbet = (hedef: SohbetHedefi): Sohbet => {
  const { isConnected, sendMessage, subscribeMessages } = useWebSocket();
  const benimId = useAuthStore(s => s.user?.uid ?? null);
  const peerId = hedef.tur === 'dm' ? hedef.peerId : null;

  const [mesajlar, setMesajlar] = useState<SohbetMesaji[]>([]);
  const [taslak, setTaslak] = useState('');
  const [gonderimHatasi, setGonderimHatasi] = useState<string | null>(null);
  const [moderasyonSonucu, setModerasyonSonucu] = useState<string | null>(null);
  const [kanal, setKanal] = useState<string | null>(peerId ? null : DUNYA_KANALI);

  const kanalRef = useRef(kanal);
  kanalRef.current = kanal;
  const benimRef = useRef(benimId);
  benimRef.current = benimId;
  const defter = useRef<Defter>([]);
  const canli = useRef(true);
  const hedefRef = useRef(hedef);
  hedefRef.current = hedef;

  useEffect(() => {
    canli.current = true;
    return () => {
      canli.current = false;
    };
  }, []);

  // ── Gelen zarflar ──
  useEffect(
    () =>
      subscribeMessages((msg: WSMessageIn) => {
        if (msg.type === 'chat:history') {
          const g = gecmisCoz(msg.payload);
          if (!g) return;
          const benim = peerId ? dmKanaliMi(g.kanal, peerId, benimRef.current) : g.kanal === DUNYA_KANALI;
          if (!benim) return;
          setKanal(g.kanal);
          setMesajlar(g.mesajlar);
        } else if (msg.type === 'chat:message') {
          const m = mesajCoz(msg.payload);
          if (!m || !kanalRef.current || m.channel !== kanalRef.current) return;
          setMesajlar(l => mesajEkle(l, m));
        } else if (msg.type === 'chat:sendResult') {
          const s = sonucCoz(msg.payload);
          if (!s) return;
          const d = defterdenDus(defter.current, s, kanalRef.current);
          if (!d) return; // başka bir yüzeyin cevabı
          defter.current = d.defter;
          if (s.ok) {
            setGonderimHatasi(null);
            setTaslak('');
            const ben = benimRef.current;
            if (ben) setMesajlar(l => mesajEkle(l, onayliMesaj(s, d.govde, ben)));
          } else {
            setGonderimHatasi(gonderimCumlesi(s.kod, s.bitis));
          }
        }
      }),
    [subscribeMessages, peerId],
  );

  // ── Abonelik: her BAĞLANIŞTA (ilk açılış + yeniden bağlanma) ──
  const aboneRef = useRef(false);
  useEffect(() => {
    if (!isConnected) {
      aboneRef.current = false; // soket gitti, sunucudaki abonelik de gitti
      defter.current = []; // cevabı gelmeyecek gönderimler
      return;
    }
    sendMessage({ type: 'chat:subscribe', payload: ABONE_YUKU(hedefRef.current) });
    sendMessage({ type: 'chat:history', payload: GECMIS_YUKU(hedefRef.current) });
    aboneRef.current = true;
  }, [isConnected, sendMessage, peerId]);

  useEffect(
    () => () => {
      if (aboneRef.current) sendMessage({ type: 'chat:unsubscribe', payload: ABONE_YUKU(hedefRef.current) });
    },
    [sendMessage],
  );

  const taslakDegisti = useCallback((metin: string) => setTaslak(taslakKirp(metin)), []);

  const gonderebilir = !bosMu(taslak) && isConnected && kanal !== null;

  const gonder = useCallback(() => {
    const temiz = taslak.trim();
    if (!temiz) return;
    // ⚠ Bağlantı yoksa SESSİZCE DÜŞMEZ (iOS `chatSend` → CHAT_OFFLINE).
    if (!isConnected) {
      setGonderimHatasi(gonderimCumlesi('CHAT_OFFLINE'));
      return;
    }
    if (!kanalRef.current) return; // DM anahtarı gelmeden yazılmaz
    setGonderimHatasi(null);
    defter.current = deftereYaz(defter.current, temiz);
    const h = hedefRef.current;
    sendMessage({
      type: 'chat:send',
      payload: h.tur === 'dunya' ? { channel: DUNYA_KANALI, body: temiz } : { channel: 'dm', body: temiz, peerId: h.peerId },
    });
  }, [taslak, isConnected, sendMessage]);

  const raporla = useCallback(async (m: SohbetMesaji) => {
    // ⚠ Sebep ZORUNLU (sunucu): iOS'un yazdığı cümle, iki yüzeyde de aynı anahtar.
    const s = await mesajiRaporla(m.id, sosyalT('chat.report.reason'));
    if (!canli.current) return;
    // ⚠ Rapor mesajı GİZLEMEZ (sunucu kuralı): moderasyon bir sayıya değil karara bağlı.
    setModerasyonSonucu(s.ok ? sosyalT('chat.report.done') : restCumlesi(s.kod, 'chat.report.failed'));
  }, []);

  const engelle = useCallback(async (senderId: string) => {
    const s = await kullaniciyiEngelle(senderId);
    if (!canli.current) return s.ok;
    if (s.ok) {
      setMesajlar(l => gondereniDusur(l, senderId));
      setModerasyonSonucu(sosyalT('chat.block.done'));
    } else {
      setModerasyonSonucu(restCumlesi(s.kod, 'chat.block.failed'));
    }
    return s.ok;
  }, []);

  return {
    mesajlar,
    taslak,
    taslakDegisti,
    gonderimHatasi,
    moderasyonSonucu,
    bagli: isConnected,
    kanal,
    benimId,
    gonderebilir,
    gonder,
    raporla,
    engelle,
  };
};

/**
 * Gelen kutusunun canlı dinleyicisi (iOS `DmInboxViewModel` `chatMessages`
 * aboneliği). WS sağlayıcısına dokunmadan: gelen kutusu ekranı açıkken bağlı.
 */
export const useGelenKutusuCanli = (canliMesaj: (m: SohbetMesaji) => void) => {
  const { subscribeMessages } = useWebSocket();
  useEffect(
    () =>
      subscribeMessages(msg => {
        if (msg.type !== 'chat:message') return;
        const m = mesajCoz(msg.payload);
        if (m) canliMesaj(m);
      }),
    [subscribeMessages, canliMesaj],
  );
};
