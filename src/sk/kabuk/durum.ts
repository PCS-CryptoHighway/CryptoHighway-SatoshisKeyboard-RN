/**
 * Kabuğun DURUMU (A-10) — iOS `SKKabukDurumu` + `SKKokKabuk`un `@State`leri.
 *
 *   · `mod`        — terminal dünyasının modu; SOL TUŞUN ADI budur (§0.3).
 *   · `altPil`     — train · keyboard · signal pil değerleri.
 *   · `proCoin`    — Pro'nun coin'i (BTC→ETH→SOL döngüsü, Reader 2026-09-23).
 *   · `dunya`      — görünen dünya (iOS: kökün `@State`i).
 *   · `tekrarBasis`/`tepeye` — dünya başına sayaçlar (Reader 2026-09-23 · sk-gezinme A4).
 *   · `cekmeceAcik` — yalnız üst çubuk yazar (iOS nöbet Y5).
 *
 * Kalıcılık anahtarları iOS'unkilerle AYNI (`sk_pil_terminal` … `sk_pil_pro`):
 * hesap ortak, kabuk tercihi de aynı adla yaşar.
 *
 * ⚠ SICAK YOL BURADA DEĞİL: kaydırma ofseti ve kapsül küçülmesi reanimated
 *   paylaşılan değerdir (`kaydirma.ts`); bu depo yalnız oyuncunun BİLEREK
 *   yaptığı düşük frekanslı dokunuşla değişir (build 214 dersi).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { pilSecenegiMi, pilVarsayilani, type SkDunyaAdi, type SkMod } from './sozlesme';

export const PIL_ANAHTARI: Record<SkDunyaAdi, string> = {
  terminal: 'sk_pil_terminal',
  train: 'sk_pil_train',
  keyboard: 'sk_pil_keyboard',
  signal: 'sk_pil_signal',
  pro: 'sk_pil_pro',
};

export const PRO_COINLER = ['BTC', 'ETH', 'SOL'] as const;

/** iOS `SKKokKabuk.tekrarBasisFreni` — 0,5 sn (Reader 2026-09-24). */
export const TEKRAR_BASIS_FRENI_MS = 500;
/** iOS `SKKokKabuk.ciftDokunusPenceresi` — 0,4 sn (sk-gezinme A5). */
export const CIFT_DOKUNUS_PENCERESI_MS = 400;
/** iOS `SKUstKayma.tepePayi` — bu kadar kayma "tepede" sayılır. */
export const TEPE_PAYI = 24;

/** Saf karar — iOS `frenGecer`. */
export const frenGecer = (simdi: number, son: number | undefined): boolean =>
  son === undefined || simdi - son >= TEKRAR_BASIS_FRENI_MS;
/** Saf karar — iOS `ciftDokunus`. */
export const ciftDokunus = (simdi: number, degisim: number | undefined): boolean =>
  degisim !== undefined && simdi - degisim < CIFT_DOKUNUS_PENCERESI_MS;
/** Saf karar — iOS `tusKademesi`. */
export const tusKademesi = (ofset: number): 'tepeye' | 'ikinciKademe' =>
  ofset > TEPE_PAYI ? 'tepeye' : 'ikinciKademe';

type Sayaclar = Record<SkDunyaAdi, number>;
const sifir = (): Sayaclar => ({ terminal: 0, train: 0, keyboard: 0, signal: 0, pro: 0 });

type Durum = {
  mod: SkMod;
  altPil: Record<'train' | 'keyboard' | 'signal', string>;
  proCoin: (typeof PRO_COINLER)[number];
  dunya: SkDunyaAdi;
  tekrarBasis: Sayaclar;
  tepeye: Sayaclar;
  cekmeceAcik: boolean;
  /** Son dünya değişimi (ms) — çift dokunuş penceresi. */
  sonDunyaDegisimi: number | undefined;
  /** Dünya başına son GEÇEN tekrar basış (ms) — fren. */
  sonTekrarBasis: Partial<Sayaclar>;

  yukle: () => Promise<void>;
  pilDegeri: (d: SkDunyaAdi) => string;
  pilSec: (d: SkDunyaAdi, deger: string) => void;
  coinDondur: () => void;
  dunyaSec: (d: SkDunyaAdi) => void;
  /** Bulunduğun dünyanın tuşu: `{ kademe }` — ne yaptığını döner (test/probe). */
  kendiTusu: (d: SkDunyaAdi, tepede: boolean, simdi?: number) => 'tepeye' | 'yenile' | 'coin' | 'fren';
  cekmeceAc: () => void;
  cekmeceKapat: () => void;
};

export const useSkDurum = create<Durum>((set, get) => ({
  mod: 'fun',
  altPil: { train: pilVarsayilani('train'), keyboard: pilVarsayilani('keyboard'), signal: pilVarsayilani('signal') },
  proCoin: 'BTC',
  dunya: 'terminal',
  tekrarBasis: sifir(),
  tepeye: sifir(),
  cekmeceAcik: false,
  sonDunyaDegisimi: undefined,
  sonTekrarBasis: {},

  yukle: async () => {
    try {
      const okunan = await AsyncStorage.multiGet(Object.values(PIL_ANAHTARI));
      const k = Object.fromEntries(okunan) as Record<string, string | null>;
      const mod = k[PIL_ANAHTARI.terminal];
      const pro = k[PIL_ANAHTARI.pro];
      const altPil = { ...get().altPil };
      for (const d of ['train', 'keyboard', 'signal'] as const) {
        const v = k[PIL_ANAHTARI[d]];
        if (v && pilSecenegiMi(d, v)) altPil[d] = v;
      }
      set({
        mod: mod === 'fun' || mod === 'ranked' ? mod : get().mod,
        proCoin: (PRO_COINLER as readonly string[]).includes(pro ?? '') ? (pro as Durum['proCoin']) : get().proCoin,
        altPil,
      });
    } catch {}
  },

  pilDegeri: d => {
    const s = get();
    if (d === 'terminal') return s.mod;
    if (d === 'pro') return s.proCoin;
    return s.altPil[d];
  },

  pilSec: (d, deger) => {
    if (!pilSecenegiMi(d, deger)) return;
    if (d === 'terminal') set({ mod: deger as SkMod });
    else if (d === 'pro') set({ proCoin: deger as Durum['proCoin'] });
    else set({ altPil: { ...get().altPil, [d]: deger } });
    AsyncStorage.setItem(PIL_ANAHTARI[d], deger).catch(() => {});
  },

  coinDondur: () => {
    const ix = PRO_COINLER.indexOf(get().proCoin);
    get().pilSec('pro', PRO_COINLER[(ix + 1) % PRO_COINLER.length]);
  },

  dunyaSec: d => {
    if (get().dunya === d) return;
    set({ dunya: d, sonDunyaDegisimi: Date.now() });
  },

  kendiTusu: (d, tepede, simdi = Date.now()) => {
    const s = get();
    // A5: dünya değişiminden hemen sonraki çift dokunuş → yalnız tepeye.
    if (ciftDokunus(simdi, s.sonDunyaDegisimi)) {
      set({ tepeye: { ...s.tepeye, [d]: s.tepeye[d] + 1 } });
      return 'tepeye';
    }
    if (!tepede) {
      set({ tepeye: { ...s.tepeye, [d]: s.tepeye[d] + 1 } });
      return 'tepeye';
    }
    if (d === 'pro') {
      s.coinDondur();
      return 'coin';
    }
    if (!frenGecer(simdi, s.sonTekrarBasis[d])) return 'fren';
    set({
      sonTekrarBasis: { ...s.sonTekrarBasis, [d]: simdi },
      tekrarBasis: { ...s.tekrarBasis, [d]: s.tekrarBasis[d] + 1 },
    });
    return 'yenile';
  },

  cekmeceAc: () => set({ cekmeceAcik: true }),
  cekmeceKapat: () => set({ cekmeceAcik: false }),
}));
