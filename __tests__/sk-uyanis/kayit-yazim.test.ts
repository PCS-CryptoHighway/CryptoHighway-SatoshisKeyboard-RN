/**
 * Blok 246 (T2 RN) — uyanış KAYDI kapı kararından ayrılır (IOS-RN-TRIAL-MIMARI-NOTU §5, §9).
 *
 * Sunucu denemesi (`deneme.service.ts` D6) `skOnboarding.completedAt` dolunca başlar;
 * `completedAt`ı yalnız `POST /sk/onboarding/complete` yazar ve o da önce bir beat satırı
 * ister (yoksa 409 ONBOARDING_NOT_STARTED). `YAYINDA = false` iken önbellek hiç dolmaz;
 * eski koşul (`durum() === 'bilinmiyor'` → çık) yüzünden beat de complete de hiç gitmiyordu.
 *
 * Yeni kural: oturum (uid) varsa beat ve complete `YAYINDA`dan bağımsız gider. Kapının
 * kararı (`kapiAcik` girdileri, `YAYINDA`, önbellek anlamı) DEĞİŞMEZ.
 *
 * K1 YAYINDA=false + oturum → beat ve complete gider (stub sayar)
 * K2 oturum yok → hiçbiri gitmez
 * K3 kapı kararı değişmedi
 * K4 cihaz bitti ∧ sunucu completed:false → tek complete (açılış garantisi)
 * K5 (T2b) garanti complete'ten ÖNCE son vuruşu (`arcade-result`) yollar ve BEKLER (web 247 sırası)
 * K6 (T2b) probe yalıtımı: probe açıkken oturum olsa da hiçbir kayıt yazılmaz (iOS `uid != nil && !probe`)
 * K7 (KARAR 16, Server D6) cihaz işareti uyanışı BİTİREN uid'i saklar; garanti yalnız o uid'de koşar
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../src/sk/uyanis/servis/istemci', () => ({
  ...jest.requireActual('../../src/sk/uyanis/servis/istemci'),
  uid: jest.fn(() => null),
  onboardingOku: jest.fn(),
  vurusGonder: jest.fn(() => Promise.resolve({ veri: { completed: false, lastBeat: null } })),
  tamamlaGonder: jest.fn(() => Promise.resolve({ veri: { completed: true, lastBeat: 'arcade-result' } })),
}));

import fs from 'fs';
import path from 'path';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../../src/sk/uyanis/servis/istemci';
import { CIHAZ_ANAHTARI, YAYINDA, kapiAcik } from '../../src/sk/uyanis/cekirdek/kapi';
import * as kayit from '../../src/sk/uyanis/servis/kayit';

const { hesapKaydi, uyanisKapisiAcik } = kayit;
const m = api as jest.Mocked<typeof api>;

const oturum = (u: string | null) => m.uid.mockImplementation(() => u);
/** Bu cihazda uyanışı `u` bitirdi: eski işaret (kapı) + bitiren uid (garanti, K7). */
const cihazBitir = async (u: string | null) => {
  await AsyncStorage.setItem(CIHAZ_ANAHTARI, 'true');
  if (u) await AsyncStorage.setItem(kayit.CIHAZ_UID_ANAHTARI ?? 'sk_uyanis_uid', u);
};
const sayac = () => ({
  beat: m.vurusGonder.mock.calls.length,
  complete: m.tamamlaGonder.mock.calls.length,
  oku: m.onboardingOku.mock.calls.length,
});

beforeEach(async () => {
  jest.clearAllMocks();
  m.vurusGonder.mockImplementation(() => Promise.resolve({ veri: { completed: false, lastBeat: null } }));
  m.tamamlaGonder.mockImplementation(() => Promise.resolve({ veri: { completed: true, lastBeat: 'arcade-result' } }));
  oturum(null);
  hesapKaydi.onbellekKur(null);
  kayit.bitisGarantisiSifirla();
  await AsyncStorage.clear();
});

describe('K1 YAYINDA=false + oturum → beat ve complete gider', () => {
  it('bugünkü üretim hâli: yayında değil, önbellek yüklenmez', async () => {
    expect(YAYINDA).toBe(false);
    oturum('u1');
    await hesapKaydi.yukle();
    expect(hesapKaydi.durum()).toBe('bilinmiyor');
    expect(m.onboardingOku).not.toHaveBeenCalled();
  });

  it('her vuruş POST /sk/onboarding/beat olarak gider', async () => {
    oturum('u1');
    await hesapKaydi.yukle();
    hesapKaydi.vurusYaz('intro');
    hesapKaydi.vurusYaz('awake');
    expect(m.vurusGonder.mock.calls).toEqual([['intro'], ['awake']]);
  });

  it('bitiş POST /sk/onboarding/complete olarak bir kez gider', async () => {
    oturum('u1');
    await hesapKaydi.yukle();
    hesapKaydi.tamamlaYaz();
    expect(sayac()).toEqual({ beat: 0, complete: 1, oku: 0 });
  });
});

describe('K2 oturum yok → hiçbir şey gitmez', () => {
  it('eski kurulum (işaret var, uid yok) + oturum yok → garanti okumaz', async () => {
    await cihazBitir(null);
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('vuruş, bitiş ve açılış garantisi ağa çıkmaz', async () => {
    await cihazBitir('u1');
    hesapKaydi.vurusYaz('intro');
    hesapKaydi.tamamlaYaz();
    await kayit.bitisiGarantile();
    await kayit.acilisKaydi();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });
});

describe('K3 kapı kararı değişmedi', () => {
  it('önbellek bilinmiyorken yazım önbelleğe dokunmaz', async () => {
    oturum('u1');
    hesapKaydi.vurusYaz('intro');
    hesapKaydi.tamamlaYaz();
    expect(hesapKaydi.durum()).toBe('bilinmiyor');
  });

  it('oturum varken de kapı kapalı (YAYINDA=false, probe yok) — kapiAcik girdileri aynı', async () => {
    oturum('u1');
    hesapKaydi.vurusYaz('intro');
    expect(await uyanisKapisiAcik()).toBe(false);
    expect(await uyanisKapisiAcik()).toBe(
      kapiAcik({ probe: false, yayinda: YAYINDA, hesap: 'bilinmiyor', cihazBitti: false }),
    );
    await AsyncStorage.setItem(CIHAZ_ANAHTARI, 'true');
    expect(await uyanisKapisiAcik()).toBe(false);
  });

  it('önbellek doluysa eski anlam aynen: yok → basladi → bitti', () => {
    oturum('u1');
    hesapKaydi.onbellekKur({ uid: 'u1', durum: 'yok' });
    hesapKaydi.vurusYaz('intro');
    expect(hesapKaydi.durum()).toBe('basladi');
    hesapKaydi.tamamlaYaz();
    expect(hesapKaydi.durum()).toBe('bitti');
    expect(sayac()).toEqual({ beat: 1, complete: 1, oku: 0 });
  });

  it('başka hesabın önbelleği bu hesabın durumu sayılmaz', () => {
    oturum('u2');
    hesapKaydi.onbellekKur({ uid: 'u1', durum: 'yok' });
    hesapKaydi.vurusYaz('intro');
    expect(hesapKaydi.durum()).toBe('bilinmiyor');
    expect(sayac().beat).toBe(1);
  });
});

describe('K4 açılış garantisi: cihaz bitti ∧ sunucu completed:false → tek complete', () => {
  const sunucu = (v: { completed: boolean; lastBeat: string | null } | null) =>
    m.onboardingOku.mockResolvedValue(v ? { veri: v } : { hata: { status: 503 } });

  it('açılış (acilisKaydi) kaybolan bitişi bir kez yeniden yollar', async () => {
    oturum('u1');
    await cihazBitir('u1');
    sunucu({ completed: false, lastBeat: 'arcade-result' });
    await kayit.acilisKaydi();
    expect(sayac()).toEqual({ beat: 1, complete: 1, oku: 1 });
    await kayit.acilisKaydi();
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 1, complete: 1, oku: 1 });
  });

  it('sunucu zaten bitti diyorsa complete gitmez', async () => {
    oturum('u1');
    await cihazBitir('u1');
    sunucu({ completed: true, lastBeat: 'arcade-result' });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 1 });
  });

  it('bitiren uid var ama işaret yok → okunmaz (kapının işareti de şart)', async () => {
    oturum('u1');
    await AsyncStorage.setItem(kayit.CIHAZ_UID_ANAHTARI, 'u1');
    sunucu({ completed: false, lastBeat: null });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('cihaz işareti yoksa sunucu okunmaz bile', async () => {
    oturum('u1');
    sunucu({ completed: false, lastBeat: null });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('sunucu okunamadıysa (hata) complete gitmez — okunamadı ≠ bitmedi', async () => {
    oturum('u1');
    await cihazBitir('u1');
    sunucu(null);
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 1 });
  });

  it('okuma sırasında oturum değiştiyse öteki hesaba complete yazılmaz', async () => {
    oturum('u1');
    await cihazBitir('u1');
    m.onboardingOku.mockImplementation(async () => {
      oturum('u2');
      return { veri: { completed: false, lastBeat: 'arcade-result' } };
    });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 1 });
  });

  it('YAYINDA=false iken de çalışır (kapıdan bağımsız)', async () => {
    expect(YAYINDA).toBe(false);
    oturum('u1');
    await cihazBitir('u1');
    sunucu({ completed: false, lastBeat: 'arcade-result' });
    await kayit.bitisiGarantile();
    expect(sayac().complete).toBe(1);
    expect(await uyanisKapisiAcik()).toBe(false);
  });

  it('uygulama açılışı acilisKaydi\'yi çağırır (App.tsx, auth hazır olunca)', () => {
    const app = fs.readFileSync(path.join(__dirname, '../../App.tsx'), 'utf8');
    expect(app).toMatch(/import \{[^}]*\bacilisKaydi\b[^}]*\} from '\.\/src\/sk\/uyanis\/servis\/kayit'/);
    expect(app).toMatch(/if \(!loading\) acilisKaydi\(\)/);
  });
});

describe('K5 garanti: son vuruş complete\'ten önce, beklenerek (T2b, web 247 sırası)', () => {
  it('sıra: arcade-result beat → complete; beat bitmeden complete gitmez', async () => {
    oturum('u1');
    await cihazBitir('u1');
    m.onboardingOku.mockResolvedValue({ veri: { completed: false, lastBeat: null } });
    const sira: string[] = [];
    let beatBitir: () => void = () => {};
    m.vurusGonder.mockImplementation(v => {
      sira.push(`beat:${v}`);
      return new Promise(c => {
        beatBitir = () => c({ veri: { completed: false, lastBeat: v } });
      });
    });
    m.tamamlaGonder.mockImplementation(async () => {
      sira.push('complete');
      return { veri: { completed: true, lastBeat: 'arcade-result' } };
    });
    const is = kayit.bitisiGarantile();
    await new Promise(r => setTimeout(r, 0)); // AsyncStorage okumaları (işaret + uid) bitsin; beat askıda
    expect(sira).toEqual(['beat:arcade-result']);
    beatBitir();
    expect(await is).toBe(true);
    expect(sira).toEqual(['beat:arcade-result', 'complete']);
  });

  it('beat beklenirken oturum değiştiyse complete yazılmaz', async () => {
    oturum('u1');
    await cihazBitir('u1');
    m.onboardingOku.mockResolvedValue({ veri: { completed: false, lastBeat: null } });
    m.vurusGonder.mockImplementation(async () => {
      oturum('u2');
      return { veri: { completed: false, lastBeat: 'arcade-result' } };
    });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 1, complete: 0, oku: 1 });
  });

  it('sunucu zaten bitti diyorsa beat de gitmez', async () => {
    oturum('u1');
    await cihazBitir('u1');
    m.onboardingOku.mockResolvedValue({ veri: { completed: true, lastBeat: 'arcade-result' } });
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 1 });
  });
});

describe('K6 probe yalıtımı (T2b, iOS `uid != nil && !probe`)', () => {
  afterEach(() => kayit.uyanisProbu.sifirla());

  it('probe açıkken oturum olsa da vuruş, bitiş ve garanti yazılmaz', async () => {
    oturum('u1');
    await cihazBitir('u1');
    m.onboardingOku.mockResolvedValue({ veri: { completed: false, lastBeat: null } });
    kayit.uyanisProbu.ac('strike-offer');
    expect(kayit.uyanisProbu.baslangic()).toBe('strike-offer');
    hesapKaydi.vurusYaz('strike-offer');
    hesapKaydi.tamamlaYaz();
    await kayit.bitisiGarantile();
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('probe kapanınca aynı hesap yeniden yazar', () => {
    oturum('u1');
    kayit.uyanisProbu.ac('intro');
    hesapKaydi.vurusYaz('intro');
    kayit.uyanisProbu.sifirla();
    hesapKaydi.vurusYaz('prompt');
    expect(m.vurusGonder.mock.calls).toEqual([['prompt']]);
  });
});

describe('K7 garanti yalnız uyanışı bitiren hesapta (KARAR 16 · Server D6)', () => {
  const sunucuBitmedi = () => m.onboardingOku.mockResolvedValue({ veri: { completed: false, lastBeat: null } });

  it('anahtar adı (iOS ikiziyle aynı)', () => {
    expect(kayit.CIHAZ_UID_ANAHTARI).toBe('sk_uyanis_uid');
  });

  it('başka hesap (ikinci uid) → hiçbir istek yok', async () => {
    oturum('u2');
    await cihazBitir('u1');
    sunucuBitmedi();
    expect(await kayit.bitisiGarantile()).toBe(false);
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('aynı hesap → beat + complete', async () => {
    oturum('u1');
    await cihazBitir('u1');
    sunucuBitmedi();
    expect(await kayit.bitisiGarantile()).toBe(true);
    expect(sayac()).toEqual({ beat: 1, complete: 1, oku: 1 });
  });

  it('eski kurulum: işaret var, saklı uid yok → garanti koşmaz (bilinçli dar kayıp)', async () => {
    oturum('u1');
    await cihazBitir(null);
    sunucuBitmedi();
    expect(await kayit.bitisiGarantile()).toBe(false);
    expect(sayac()).toEqual({ beat: 0, complete: 0, oku: 0 });
  });

  it('uyanisKaydi.tamamla bitiren uid\'i yazar; kapı işareti de aynen yazılır', async () => {
    oturum('u1');
    kayit.uyanisKaydi.tamamla(true);
    await new Promise(r => setTimeout(r, 0));
    expect(await AsyncStorage.getItem(CIHAZ_ANAHTARI)).toBe('true');
    expect(await AsyncStorage.getItem('sk_uyanis_uid')).toBe('u1');
  });

  it('oturumsuz bitiş uid yazmaz (işaret yine yazılır)', async () => {
    kayit.uyanisKaydi.tamamla(true);
    await new Promise(r => setTimeout(r, 0));
    expect(await AsyncStorage.getItem(CIHAZ_ANAHTARI)).toBe('true');
    expect(await AsyncStorage.getItem('sk_uyanis_uid')).toBeNull();
  });
});
