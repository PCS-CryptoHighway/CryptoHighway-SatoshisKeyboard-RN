/**
 * Kabuğun DURUMU (A-10) — iOS `SKKabukDurumu` + `SKKokKabuk`un `@State`leri.
 *
 *   · `mod`        — terminal dünyasının modu; SOL TUŞUN ADI budur (§0.3).
 *   · `altPil`     — train · keyboard · signal pil değerleri.
 *   · `proCoin`    — Pro'nun coin'i (BTC→ETH→SOL döngüsü, Reader 2026-09-23).
 *   · `proPiyasa`  — Pro'nun PİYASASI: coin'in pilindeki seçenek (BTC · ETH/PAXG ·
 *                    SOL/KEY; iOS M1-E · E-2). Oturum tercihi, kayıt değil.
 *   · `rayCipi`    — dünya İÇİNDE açık duran ray çipi (iOS M3 · I4-A); `undefined`
 *                    = rayın ilk çipi (kök). Oturum tercihi, kayıt değil.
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
import {
  PRO_COINLER, dunyaPili, pilSecenegiMi, pilVarsayilani, type SkDunyaAdi, type SkMod,
} from './sozlesme';

export const PIL_ANAHTARI: Record<SkDunyaAdi, string> = {
  terminal: 'sk_pil_terminal',
  train: 'sk_pil_train',
  keyboard: 'sk_pil_keyboard',
  signal: 'sk_pil_signal',
  pro: 'sk_pil_pro',
};

export { PRO_COINLER };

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
  proCoin: string;
  proPiyasa: string;
  rayCipi: Partial<Record<SkDunyaAdi, string>>;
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
  /** iOS `SKKabukDurumu.cipSec` — çipi dünya içinde aç (`ad`) ya da köke dön (`undefined`). */
  cipSec: (d: SkDunyaAdi, ad: string | undefined) => void;
  dunyaSec: (d: SkDunyaAdi) => void;
  /** Bulunduğun dünyanın tuşu: `{ kademe }` — ne yaptığını döner (test/probe). */
  kendiTusu: (d: SkDunyaAdi, tepede: boolean, simdi?: number) => 'tepeye' | 'yenile' | 'coin' | 'fren';
  cekmeceAc: () => void;
  cekmeceKapat: () => void;
};

export const useSkDurum = create<Durum>((set, get) => ({
  mod: 'fun',
  altPil: { train: pilVarsayilani('train'), keyboard: pilVarsayilani('keyboard'), signal: pilVarsayilani('signal') },
  proCoin: PRO_COINLER[0],
  proPiyasa: PRO_COINLER[0],
  rayCipi: {},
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
      const coin = pro && PRO_COINLER.includes(pro) ? pro : get().proCoin;
      set({
        mod: mod === 'fun' || mod === 'ranked' ? mod : get().mod,
        proCoin: coin,
        proPiyasa: coin === get().proCoin ? get().proPiyasa : coin,
        altPil,
      });
    } catch {}
  },

  pilDegeri: d => {
    const s = get();
    if (d === 'terminal') return s.mod;
    if (d === 'pro') return s.proPiyasa;
    return s.altPil[d];
  },

  pilSec: (d, deger) => {
    const s = get();
    // iOS `sec`: değer bu dünyanın BUGÜNKÜ pilinde olmalı (Pro'da seçili coin'in piyasaları).
    if (!pilSecenegiMi(d, deger) || !dunyaPili(d, s.proCoin).secenekler.some(x => x.anahtar === deger)) return;
    // Pil rayı değiştirir ve o rayın KÖKÜNE gider: açık çip düşer.
    const rayCipi = { ...s.rayCipi, [d]: undefined };
    if (d === 'pro') {
      // Piyasa seçimi: coin değişmez, kayıt tutulmaz (iOS: oturum tercihi).
      set({ proPiyasa: deger, rayCipi });
      return;
    }
    if (d === 'terminal') set({ mod: deger as SkMod, rayCipi });
    else set({ altPil: { ...s.altPil, [d]: deger }, rayCipi });
    AsyncStorage.setItem(PIL_ANAHTARI[d], deger).catch(() => {});
  },

  /** iOS `proCoinSec` — coin değişince piyasa coin'in kendi piyasasına döner. */
  coinDondur: () => {
    const ix = PRO_COINLER.indexOf(get().proCoin);
    const coin = PRO_COINLER[(ix + 1) % PRO_COINLER.length];
    set({ proCoin: coin, proPiyasa: coin });
    AsyncStorage.setItem(PIL_ANAHTARI.pro, coin).catch(() => {});
  },

  cipSec: (d, ad) => {
    if (get().rayCipi[d] === ad) return;
    set({ rayCipi: { ...get().rayCipi, [d]: ad } });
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
