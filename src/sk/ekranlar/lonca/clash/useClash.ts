/**
 * CLASH durumu — iOS `ClashViewModel`in Android eşi (A-20).
 *
 * 🔴 TEK GERÇEK KAYNAĞI SUNUCU: bu kanca hiçbir sonuç hesaplamaz (güç
 * toplamaz, kazanan seçmez, alan etkisi uygulamaz). Gösterir ve NİYETİ geri
 * gönderir.
 *
 * Okuma ritmi (iOS ile aynı gerekçeler):
 *   · ekran ODAKLANINCA bir kez (dürtü uygulama kapalıyken gelmiş olabilir);
 *   · `clash:changed` dürtüsünde (yoklama yok);
 *   · kuyruktayken 10 sn'de bir YEDEK — eşleştirme sunucuda `GET /clashes/queue`in
 *     İÇİNDE koşar; kimse sormazsa iki oyuncu da sonsuza dek bekler. Yedek
 *     tercih değil, o tasarımın gereği.
 *     ⚠ iOS yedeği yalnız "kuyruğa gir"e basınca kurar; ekran sonra yeniden
 *     açılırsa (oyuncu hâlâ kuyruktayken) yedek kurulmaz. Android yedeği
 *     sunucunun `inQueue`suna bağlar → gerekçenin kendisi her açılışta geçerli.
 *
 * Varsayılan react-query yoklaması (`QueryProvider`: 3 dk `refetchInterval`)
 * bu sorgularda KAPALI: dürtüsü olan bir veriyi saatle sormak, iOS'un
 * yasakladığı şeydir.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useWebSocket } from '../../../../providers/WebSocketProvider/WebSocketProvider';
import { clashServisi } from '../servis/clash';
import type { ClashGorunum, ClashKart, ClashKuyruk } from '../servis/tipler';
import { CLASH_ANAHTAR, clashDurtusunuIsle } from './durtu';

/** iOS `kuyrukBasla` — `Timer(withTimeInterval: 10)`. */
export const KUYRUK_YEDEGI_MS = 10_000;

const YOKLAMA_YOK = { refetchInterval: false as const, refetchOnWindowFocus: false, retry: false };

const hataMetni = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Dürtüye abone olur (iOS `RealTimeCenter.shared.clashChanges`). */
export const useClashDurtusu = (eslesti?: (clashId: string) => void) => {
  const { subscribeMessages } = useWebSocket();
  const qc = useQueryClient();
  const eslestiRef = useRef(eslesti);
  eslestiRef.current = eslesti;
  useEffect(
    () =>
      subscribeMessages(m => {
        clashDurtusunuIsle(m, qc, id => eslestiRef.current?.(id));
      }),
    [subscribeMessages, qc],
  );
};

/** Katalog — BİR KEZ (maç içinde değişmez); hata sessiz (iOS `sessizHata`). */
export const useClashKatalogu = (): Record<string, ClashKart> => {
  const q = useQuery({
    queryKey: CLASH_ANAHTAR.kartlar,
    queryFn: clashServisi.kartlar,
    staleTime: Infinity,
    ...YOKLAMA_YOK,
  });
  const liste = q.data;
  return useMemo(() => Object.fromEntries((liste ?? []).map(k => [k.key, k])), [liste]);
};

// ── Lobi ─────────────────────────────────────────────────────────────────

export const useClashLobisi = (eslesti: (clashId: string) => void) => {
  const qc = useQueryClient();
  const [hata, setHata] = useState<string | null>(null);
  useClashDurtusu(eslesti);
  const katalog = useClashKatalogu();

  const kuyruk = useQuery<ClashKuyruk>({
    queryKey: CLASH_ANAHTAR.kuyruk,
    queryFn: clashServisi.kuyruk,
    staleTime: 0,
    ...YOKLAMA_YOK,
    refetchInterval: s => (s.state.data?.inQueue ? KUYRUK_YEDEGI_MS : false),
  });
  const liste = useQuery({ queryKey: CLASH_ANAHTAR.liste, queryFn: clashServisi.liste, staleTime: 0, ...YOKLAMA_YOK });
  const siralama = useQuery({
    queryKey: CLASH_ANAHTAR.siralama,
    queryFn: clashServisi.siralama,
    staleTime: 0,
    ...YOKLAMA_YOK,
  });

  // "SIRA SENDE" listede YOK (sunucu `select`i) → maç başına görünümden okunur.
  const aktifler = liste.data ?? [];
  const gorunumler = useQueries({
    queries: aktifler.map(m => ({
      queryKey: CLASH_ANAHTAR.mac(m.id),
      queryFn: () => clashServisi.gorunum(m.id),
      staleTime: 0,
      ...YOKLAMA_YOK,
    })),
  });

  // Kuyruk durumu sessiz DEĞİL (iOS `kuyrukDurumu()` hata basar).
  // ⚠ iOS'ta HER başarılı okuma (sessiz olanlar dahil) hatayı siler — dört
  // istek aynı anda gittiği için hangisinin SON bittiğine bağlı bir yarış:
  // kuyruk düşüp sıralama sonra dönerse hata hiç görünmez. Android hatayı
  // KENDİ kaynağı (kuyruk) ya da bir eylem başarılı olunca siler.
  useEffect(() => {
    if (kuyruk.error) setHata(hataMetni(kuyruk.error));
  }, [kuyruk.error, kuyruk.errorUpdatedAt]);
  useEffect(() => {
    if (kuyruk.dataUpdatedAt) setHata(null);
  }, [kuyruk.dataUpdatedAt]);

  // iOS `.onAppear`: odaklanınca bir kez oku.
  useFocusEffect(
    useCallback(() => {
      qc.invalidateQueries({ queryKey: CLASH_ANAHTAR.kuyruk });
      qc.invalidateQueries({ queryKey: CLASH_ANAHTAR.liste });
      qc.invalidateQueries({ queryKey: CLASH_ANAHTAR.siralama });
    }, [qc]),
  );

  const gir = useMutation({
    mutationFn: clashServisi.kuyrugaGir,
    onSuccess: () => {
      setHata(null);
      qc.invalidateQueries({ queryKey: CLASH_ANAHTAR.kuyruk });
    },
    onError: e => setHata(hataMetni(e)),
  });
  const cik = useMutation({
    mutationFn: clashServisi.kuyruktanCik,
    // iOS: önce yedeği durdurur, başarıda kuyruk "değil" olur; hata sessiz.
    onMutate: () => qc.cancelQueries({ queryKey: CLASH_ANAHTAR.kuyruk }),
    onSuccess: () => {
      setHata(null);
      qc.setQueryData(CLASH_ANAHTAR.kuyruk, { inQueue: false });
    },
  });

  return {
    katalog,
    kuyruk: kuyruk.data,
    aktifler,
    /** id → görünüm (yoksa okunamadı: "SIRA SENDE" yazılmaz). */
    gorunum: (id: string): ClashGorunum | undefined => gorunumler[aktifler.findIndex(m => m.id === id)]?.data,
    siralama: siralama.data ?? [],
    hata,
    yukleniyor: gir.isPending,
    kuyrugaGir: () => gir.mutate(),
    kuyruktanCik: () => cik.mutate(),
  };
};

// ── Maç ──────────────────────────────────────────────────────────────────

export const useClashMaci = (id: string) => {
  const qc = useQueryClient();
  const [hata, setHata] = useState<string | null>(null);
  /** Seçilen hamleler: kart → alan. Teslim edilene kadar SADECE yerel. */
  const [secilenler, setSecilenler] = useState<Record<string, number>>({});
  useClashDurtusu();
  const katalog = useClashKatalogu();

  const mac = useQuery({
    queryKey: CLASH_ANAHTAR.mac(id),
    queryFn: () => clashServisi.gorunum(id),
    staleTime: 0,
    ...YOKLAMA_YOK,
  });
  const gorunum = mac.data;

  useEffect(() => {
    if (mac.error) setHata(hataMetni(mac.error));
  }, [mac.error, mac.errorUpdatedAt]);
  useEffect(() => {
    if (mac.dataUpdatedAt) setHata(null);
  }, [mac.dataUpdatedAt]);

  // ⚠ TUR DEĞİŞTİYSE SEÇİM SIFIRLANIR: eski turun seçimi yeni turda gönderilirse
  // sunucu haklı olarak reddeder ve oyuncu sebebini anlamaz.
  const tur = gorunum?.turn;
  const oncekiTur = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (tur !== undefined && oncekiTur.current !== undefined && tur !== oncekiTur.current) setSecilenler({});
    oncekiTur.current = tur;
  }, [tur]);

  const yenile = () => qc.invalidateQueries({ queryKey: CLASH_ANAHTAR.mac(id) });
  const ortak = {
    onSuccess: () => {
      setHata(null);
      yenile();
    },
    onError: (e: unknown) => setHata(hataMetni(e)),
  };
  const teslim = useMutation({
    mutationFn: () =>
      clashServisi.teslim(id, Object.entries(secilenler).map(([cardKey, slot]) => ({ cardKey, slot }))),
    ...ortak,
    onSuccess: () => {
      setSecilenler({});
      ortak.onSuccess();
    },
  });
  const yukselt = useMutation({ mutationFn: () => clashServisi.yukselt(id), ...ortak });
  const cekil = useMutation({ mutationFn: () => clashServisi.cekil(id), ...ortak });

  /**
   * Bir kartı bir alana koy / kaldır. **Hiçbir kural denetlenmez** — enerji,
   * kapasite, alan kilidi sunucunun; hata gelirse gösterilir.
   */
  const secToggle = (cardKey: string, slot: number) =>
    setSecilenler(s => {
      const y = { ...s };
      if (y[cardKey] === slot) delete y[cardKey];
      else y[cardKey] = slot;
      return y;
    });

  return {
    gorunum,
    katalog,
    secilenler,
    hata,
    yukleniyor: teslim.isPending,
    secToggle,
    teslimEt: () => teslim.mutate(),
    yukselt: () => yukselt.mutate(),
    cekil: () => cekil.mutate(),
  };
};
