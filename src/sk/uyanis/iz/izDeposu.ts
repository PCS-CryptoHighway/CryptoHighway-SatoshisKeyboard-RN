/**
 * KAYNAK İZİ — kayıt deposu + iki dokunuş durum makinesi (A-8; DERSLER KARAR 13).
 * iOS `SKKaynakIziDeposu.swift` + `SKIzBalonu` birebir.
 *
 *   GET /sk/kaynak-izi              → { surum, kayitlar[] } (açık uç; RN `apiClient`, 30 sn + 1 tekrar)
 *   GET /sk/kaynak-izi/:kod/canli   → canlı yeniden ölçüm
 *
 * İKİ DOKUNUŞ: 0 → 1 kısa balon · 1 → 2 ayrıntı · 2 → 0 kapanır. Aynı anda TEK
 * balon. Söz tutulur: "TAP AGAIN: SOURCE TRACE" yalnız kayıt ELDEYKEN yazılır;
 * kayıt yoksa dürüst OFFLINE satırı ve ikinci dokunuş kaydı yeniden ister.
 */
import { create } from 'zustand';
import { kaynakIziCanli, kaynakIziOku } from '../servis/istemci';
import { skDil } from '../../kabuk/dil';
import sayfalar from './sayfalar.json';

export type IkiDil = { en: string; tr: string };
export const yerel = (m: IkiDil): string => (skDil() === 'tr' ? m.tr : m.en);

export type IzKaydi = {
  kod: string;
  kategori: string;
  durum: string;
  balon: { kisa: IkiDil; kaynak: IkiDil; oyunda?: IkiDil | null; gercekte?: IkiDil | null };
  belge?: { url: string; erisim_tarihi?: string | null } | null;
  olcum?: { saat_utc: string; sonuc: IkiDil } | null;
  gercek_karsilik?: { url?: string | null; erisim_tarihi?: string | null; metin: IkiDil } | null;
  canli: boolean;
};
export type IzCanli = { kod: string; saat_utc: string; sonuc: IkiDil; kayitla_ayni: boolean };
export type DepoDurumu = 'bos' | 'yukleniyor' | 'hazir' | 'offline';
export type CanliDurum = { tur: 'olculuyor' } | { tur: 'sonuc'; y: IzCanli } | { tur: 'offline' };

export type AcikBalon = { kod: string; yer: string; sayfa: string | null; adim: 1 | 2 };

/** Saf geçiş (iOS `SKIzBalonu.dokun`). */
export const dokunusGecisi = (acik: AcikBalon | null, kod: string, yer: string, sayfa: string | null): AcikBalon | null => {
  if (acik && acik.yer === yer) return acik.adim === 1 ? { ...acik, adim: 2 } : null;
  return { kod, yer, sayfa, adim: 1 };
};

/** Bu kodu SOURCE TRACE bölümünde taşıyan ⓘ sayfaları (ters arama, sıralı). */
export const kodunSayfalari = (kod: string): string[] =>
  Object.entries(sayfalar as Record<string, string[]>)
    .filter(([, kodlar]) => kodlar.includes(kod))
    .map(([s]) => s)
    .sort();

export const sayfaninKodlari = (sayfa: string): string[] => (sayfalar as Record<string, string[]>)[sayfa] ?? [];

type Depo = {
  durum: DepoDurumu;
  kayitlar: Record<string, IzKaydi>;
  canli: Record<string, CanliDurum>;
  acik: AcikBalon | null;
};

export const useIz = create<Depo>(() => ({ durum: 'bos', kayitlar: {}, canli: {}, acik: null }));

export const iz = {
  yukle: async () => {
    const d = useIz.getState().durum;
    if (d !== 'bos' && d !== 'offline') return;
    useIz.setState({ durum: 'yukleniyor' });
    const y = (await kaynakIziOku()).veri as { kayitlar?: IzKaydi[] } | undefined;
    if (!y || !Array.isArray(y.kayitlar)) return useIz.setState({ durum: 'offline' });
    useIz.setState({ durum: 'hazir', kayitlar: Object.fromEntries(y.kayitlar.map(k => [k.kod, k])) });
  },

  canliOlc: async (kod: string) => {
    if (useIz.getState().canli[kod]?.tur === 'olculuyor') return;
    useIz.setState(s => ({ canli: { ...s.canli, [kod]: { tur: 'olculuyor' } } }));
    const y = (await kaynakIziCanli(kod)).veri as IzCanli | undefined;
    useIz.setState(s => ({ canli: { ...s.canli, [kod]: y ? { tur: 'sonuc', y } : { tur: 'offline' } } }));
  },

  canliUnut: (kod: string) =>
    useIz.setState(s => {
      const kalan = { ...s.canli };
      delete kalan[kod];
      return { canli: kalan };
    }),

  dokun: (kod: string, yer: string, sayfa: string | null) => {
    const once = useIz.getState().acik;
    const sonra = dokunusGecisi(once, kod, yer, sayfa);
    if (once && (!sonra || once.yer !== sonra.yer)) iz.canliUnut(once.kod);
    useIz.setState({ acik: sonra });
    // 1 → 2: OFFLINE satırının sözü — bağlantı geldiyse ikinci dokunuş izi getirir.
    if (sonra) iz.yukle();
  },

  kapat: () => {
    const a = useIz.getState().acik;
    if (a) iz.canliUnut(a.kod);
    useIz.setState({ acik: null });
  },
};
