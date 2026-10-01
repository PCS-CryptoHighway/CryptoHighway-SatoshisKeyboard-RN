/**
 * THE RETURN — dönüş anlatısının yerel anlık görüntüsü (A-20; iOS
 * `OrderHomecomingBanner.computeDiff`).
 *
 * iOS kuralı: hesap OTURUMDA BİR KEZ koşar (süreç ömürlü bayrak), önceki
 * ziyaretin görüntüsü okunur, fark çıkarılır, görüntü bir sonraki dönüş için
 * hemen yenilenir. Anahtar adları iOS `UserDefaults` adlarıyla aynı.
 * İlk ziyaret / aynı gün / gerçek değişim yok → boş (banner çizilmez).
 */
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { donusFarki, type DonusGirdisi, type DonusGorunumu } from './hesap';

export const DONUS_ANAHTARLARI = {
  gorulme: 'ordersHomecomingLastSeen',
  puan: 'ordersHomecomingCollectivePoints',
  uye: 'ordersHomecomingMembers',
  hafta: 'ordersHomecomingWeekKey',
  crest: 'ordersHomecomingCrests',
  sira: 'ordersHomecomingMyRank',
} as const;

type Sonuc = { satirlar: string[]; gunUzak: number };
let oturumSonucu: Promise<Sonuc> | null = null;

/** Test için: oturum bayrağını sıfırlar (iOS'ta süreç yeniden başlar). */
export const __donusOturumunuSifirla = () => {
  oturumSonucu = null;
};

const sayi = (v: string | null): number | null => {
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const hesapla = async (g: DonusGirdisi, simdiMs: number): Promise<Sonuc> => {
  const k = DONUS_ANAHTARLARI;
  let ham: readonly [string, string | null][] = [];
  try {
    ham = await AsyncStorage.multiGet(Object.values(k));
  } catch {}
  const oku = (a: string) => ham.find(([x]) => x === a)?.[1] ?? null;
  const onceki: DonusGorunumu = {
    // iOS saniye (Date.timeIntervalSince1970) yazar; burada da saniye.
    gorulme: sayi(oku(k.gorulme)) === null ? null : (sayi(oku(k.gorulme)) as number) * 1000,
    puan: sayi(oku(k.puan)) ?? 0,
    uye: sayi(oku(k.uye)) ?? 0,
    hafta: oku(k.hafta),
    crest: sayi(oku(k.crest)) ?? 0,
    sira: sayi(oku(k.sira)),
  };
  const sonuc = donusFarki(onceki, g, simdiMs);
  // Görüntüyü HER ziyarette yenile (gelecekteki dönüşlerin tabanı).
  try {
    await AsyncStorage.multiSet([
      [k.gorulme, String(simdiMs / 1000)],
      [k.puan, String(g.kolektifPuan)],
      [k.uye, String(g.uyeler)],
      [k.hafta, g.haftaAnahtari],
      [k.crest, String(g.crestler)],
    ]);
    if (g.siram !== null) await AsyncStorage.setItem(k.sira, String(g.siram));
    else await AsyncStorage.removeItem(k.sira);
  } catch {}
  return sonuc;
};

/** `girdi` null iken (üye değil / veri yok) hiçbir şey okunmaz, yazılmaz. */
export const useDonus = (girdi: DonusGirdisi | null): Sonuc => {
  const [sonuc, setSonuc] = useState<Sonuc>({ satirlar: [], gunUzak: 0 });
  const hazir = girdi !== null;
  useEffect(() => {
    if (!hazir || !girdi) return;
    let iptal = false;
    oturumSonucu ??= hesapla(girdi, Date.now());
    oturumSonucu.then(s => {
      if (!iptal) setSonuc(s);
    });
    return () => {
      iptal = true;
    };
    // Oturumda bir kez: ilk dolu girdi belirler (iOS init-time hesabı).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir]);
  return sonuc;
};
