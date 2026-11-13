/**
 * Blok 519 · TRAIN — servis sınıflaması, çözücüler, gösterim, oynatıcı ve P02
 * saf kuralları + üç ekranın gerçek native-stack/kök çizimi (EN + TR).
 * Veri `apiClient` sahtesinden Server biçiminde (`train.schema.ts` §2) gelir.
 */
import React from 'react';
import fs from 'fs';
import path from 'path';

// R-9: P02 artık grafik çizer (iOS `SKTrainGrafigi`); grafik kendi testinde (`grafik.test`), burada çizim yok.
jest.mock('../grafik/TrainGrafigi', () => ({ TrainGrafigi: () => null }));
jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn() },
}));
jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
const mockI18n: { language: string } = require('i18next');
jest.mock('../../../kabuk/yol', () => ({ yolYurut: jest.fn(() => true) }));
jest.mock('../../salon/durum', () => ({ useTmeEvi: () => ({ data: undefined }) }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { apiClient } from '../../../../services/apiClient';
import { yolYurut } from '../../../kabuk/yol';
import { rotalar } from '../rotalar';
import { TrainKoku } from '../TrainKoku';
import { hataSinifla, hataMetni, kokDurumu, durumMetni } from '../servis';
import { dersCoz, derslerCoz, homeCoz, seferCoz, sinyallerCoz, type AcikSinyal, type Sefer, type Tur } from '../tipler';
import { aralik, kalanSure, oynanirMi, pnl, dersBilgiKimligi, seferDurumSozu, turAdi, turDurumSozu } from '../bicim';
import { TrainDersKarti } from '../bilesen';
import { gecisSesi, guncelTur, ritimMs, sonKapananTur } from '../DersOynatici';
import { girisKarari, seciliOnizleme } from '../kalip/KalipSinyal';
import { KALIP_KAYDI, KalipGorunumu, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { DIL_TABLOSU, t } from '../dil';
import { TRAIN_KALIPLARI } from '../tipler';

const api = apiClient as unknown as Record<'get' | 'post', jest.Mock>;
const yurut = yolYurut as unknown as jest.Mock;

// ── Fikstürler (Server biçimi) ───────────────────────────────────────────

const kart = (o: Partial<Record<string, unknown>> = {}) => ({
  id: 'P02', baslik: 'Pick your risk', vaat: 'Survive 30 trades', kalip: 'sinyal-seferi', tur: 'KARAR',
  yol: 'temel', sure: { aralik: '15m', tur: 30 }, kaynakIzleri: ['a'], oyuncuDurumu: 'acik', kosul: null, sunucuAcar: true, ...o,
});
const home = (o: Partial<Record<string, unknown>> = {}) => ({
  bugununDersi: kart(),
  yollar: [{ id: 'temel', ad: 'Foundations', sira: 1, dersler: [], kapanis: 'x', biten: 1, yayindaki: 7, kilitli: false, kosul: null, rozet: null }],
  sayaclar: { bitenDers: 3, karneOrtalamasi: 71.6, dailyStreak: 0 },
  ustalik: { acik: false, kosul: null, yayindakiDers: 0 },
  nabiz: { bekleyenKarne: 0, acikSinyal: 0 },
  ...o,
});
const tur = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'sinyal-seferi', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null,
  kapanisMumMs: null, karar: { yon: 'LONG' }, sonuc: null, netP1x: null, ucretP1x: 12, oyuncuKarari: true, kararAni: null,
  kapatan: null, sinyalId: null, olusturuldu: '2026-10-27T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null,
  ...o,
});
const sefer = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P02', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 30, bitenTur: 0,
  acildi: '2026-10-27T10:00:00.000Z', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
const onizleme = (riskYuzde: number) => ({
  riskYuzde, riskP1x: riskYuzde * 100, sl: 100, tp: 110, adet: 0.01, stopNetP1x: -riskYuzde * 100, hedefNetP1x: 200,
  stopUcretP1x: 5, kaldiracKati: 1.2,
});
const sinyal = (o: Partial<AcikSinyal> = {}): AcikSinyal => ({
  tur: tur({ durum: 'BEKLIYOR' }),
  sinyal: { id: 'g1', dersId: 'P02', sembol: 'BTCUSDT', aralik: '15m', mumMs: 0, yon: 'LONG', pencereBitis: 'x', kural: { n: 20 }, olusturuldu: 'x' },
  kisiselBitis: 'x', kalanMs: 120_000, kesme: 'close', bakiyeP1x: 0, canli: { fiyat: 100, zaman: 'x' },
  onizleme: [onizleme(1), onizleme(2)], risk: { min: 0.5, max: 3, adim: 0.5, cipler: [1, 2], son: 2 },
  kesmeSecenekleri: [], olcum: { n: 2, gereken: 5 }, kisiselSure: null, ...o,
});

// ── Servis ───────────────────────────────────────────────────────────────

describe('hata sınıflaması (iOS SKTrainHatasi.sinifla)', () => {
  it.each([
    [{ status: 404 }, 'modulKapali'],
    [{ status: 404, code: 'LESSON_NOT_FOUND' }, 'bulunamadi'],
    [{ status: 409, code: 'MARKET_OFFLINE' }, 'fiyatYok'],
    [{ status: 400, code: 'INVALID_DECISION' }, 'gecersizKarar'],
    [{ status: 401 }, 'hesapGerekli'],
    [{ status: 403, code: 'ACCOUNT_LINK_REQUIRED' }, 'hesapGerekli'],
    [{ status: 500 }, 'ulasilamadi'],
    [{ status: undefined }, 'ulasilamadi'],
  ])('%j → %s', (e, beklenen) => {
    expect(hataSinifla(e as never).tur).toBe(beklenen);
  });
  it('kilit koşulu details.kosul\'dan', () => {
    expect(hataSinifla({ status: 409, code: 'LESSON_LOCKED', details: { kosul: 'Not yet: finish P01' } })).toEqual({ tur: 'kilitli', kosul: 'Not yet: finish P01' });
  });
  it('kodsuz 404 kök hâli KAPALI, ağ OFFLINE — sunucunun message\'ı ekrana girmez', () => {
    mockI18n.language = 'en';
    expect(durumMetni(kokDurumu({ tur: 'modulKapali' }))).toBe('NOT OPEN ON THIS SERVER');
    expect(durumMetni(kokDurumu({ tur: 'ulasilamadi' }))).toBe('OFFLINE · NOT CONNECTED');
    mockI18n.language = 'tr';
    expect(durumMetni('kapali')).toBe('BU SUNUCUDA AÇIK DEĞİL');
    expect(hataMetni({ tur: 'fiyatYok' })).toBe(DIL_TABLOSU.tr['sk.train.hata.MARKET_OFFLINE']);
    mockI18n.language = 'en';
  });
});

describe('çözücüler', () => {
  it('Server biçimi geçer, eksik alan düşer', () => {
    expect(homeCoz(home())).not.toBeNull();
    expect(homeCoz({ ...home(), sayaclar: { bitenDers: 1 } })).toBeNull();
    expect(dersCoz({ ...kart(), nasilCalisir: ['a'], sabitler: {} })).not.toBeNull();
    expect(dersCoz(kart())).toBeNull();
    expect(seferCoz(sefer({ turlar: [tur()] }))).not.toBeNull();
    expect(seferCoz({ ...sefer(), turlar: [{ id: 'x' }] })).toBeNull();
    expect(sinyallerCoz([sinyal()])).not.toBeNull();
  });
  it('RN X66 · tanınmayan sayım DTO\'yu düşürmez (iOS I-P09c): liste OFFLINE olmaz, kart kalır', () => {
    expect(homeCoz(home({ bugununDersi: kart({ kalip: 'uydurma' }) }))).not.toBeNull();
    const liste = derslerCoz([kart(), kart({ id: 'P99', kalip: 'uydurma', tur: 'YENI', oyuncuDurumu: 'yeni' })]);
    expect(liste?.map(k => k.id)).toEqual(['P02', 'P99']);
    expect(seferCoz(sefer({ durum: 'SURESI_DOLDU', turlar: [tur({ durum: 'SURESI_DOLDU' })] }))).not.toBeNull();
    expect(seferCoz(sefer({ durum: 'BIRAKILDI', turlar: [tur({ kalip: 'uydurma', durum: 'YENI' })] }))).not.toBeNull();
    // Metin olmayan değer hâlâ bozuk cevaptır.
    expect(derslerCoz([{ ...kart(), kalip: 7 }])).toBeNull();
    // R-A · Blok 532: kartın `sunucuAcar`ı Server'ın zorunlu alanı; yoksa ya da mantıksal değilse cevap bozuk
    // (oynatıcı onu kalıp adından türetmez, uydurmaz).
    const sunucuAcarsiz: Record<string, unknown> = kart();
    delete sunucuAcarsiz.sunucuAcar;
    expect(derslerCoz([sunucuAcarsiz])).toBeNull();
    expect(derslerCoz([kart({ sunucuAcar: 'true' })])).toBeNull();
    expect(seferCoz({ ...sefer(), durum: null })).toBeNull();
  });
  it('RN X66 · durum sözü: SURESI_DOLDU okunur, tanınmayan soluk «—»; Object üyesi anahtar sayılmaz', () => {
    expect(turDurumSozu('SURESI_DOLDU')).toBe(t('sk.train.durum.suresiDoldu'));
    expect(seferDurumSozu('SURESI_DOLDU')).toBe(t('sk.train.durum.suresiDoldu'));
    for (const d of ['YENI', 'constructor']) {
      expect(turDurumSozu(d)).toBe('—');
      expect(seferDurumSozu(d)).toBe('—');
    }
    expect(turAdi('YENI')).toBe('—');
  });
});

// ── Gösterim ─────────────────────────────────────────────────────────────

describe('gösterim (hesap yok)', () => {
  it('aralık KARAR 58 d · PnL sıfır işaretsiz · geri sayım yukarı yuvarlar', () => {
    expect(aralik('15m', 'en')).toBe('15M');
    expect(aralik('15m', 'tr')).toBe('15DK');
    expect(aralik('1d', 'tr')).toBe('1GÜN');
    expect(aralik('garip', 'en')).toBe('garip');
    expect(pnl(0)).toBe('$0.00');
    expect(pnl(75)).toBe('+$0.75');
    expect(pnl(-75)).toBe('-$0.75');
    expect(kalanSure(61_500)).toBe('1:02');
    expect(kalanSure(3_600_000)).toBe('1:00:00');
    expect(kalanSure(-5)).toBe('0:00');
    expect(dersBilgiKimligi('P02')).toBe('train.ders.p02');
  });
});

// ── Oynatıcı ─────────────────────────────────────────────────────────────

describe('oynatıcı saf kuralları', () => {
  it('güncel tur ve son kapanan (net\'li) tur', () => {
    const s = sefer({ turlar: [tur({ id: 'a', sira: 1, durum: 'KAPANDI', netP1x: 10 }), tur({ id: 'b', sira: 2, durum: 'VOID' }), tur({ id: 'c', sira: 3 })] });
    expect(guncelTur(s)?.id).toBe('c');
    expect(sonKapananTur(s)?.id).toBe('a');
    expect(guncelTur(sefer())).toBeNull();
  });
  it('geçiş sesi: net işaretiyle win/loss · VOID dismiss · ilk okumada sessiz', () => {
    const eski = sefer({ turlar: [tur({ id: 'a' })] });
    expect(gecisSesi(eski, sefer({ turlar: [tur({ id: 'a', durum: 'KAPANDI', netP1x: 0 })] }))).toBe('win');
    expect(gecisSesi(eski, sefer({ turlar: [tur({ id: 'a', durum: 'KAPANDI', netP1x: -1 })] }))).toBe('loss');
    expect(gecisSesi(eski, sefer({ turlar: [tur({ id: 'a', durum: 'VOID' })] }))).toBe('dismiss');
    expect(gecisSesi(null, sefer({ turlar: [tur({ id: 'a', durum: 'KAPANDI', netP1x: 5 })] }))).toBeNull();
    expect(gecisSesi(eski, eski)).toBeNull();
  });
  it('tazeleme ritmi: sıradaki an 1–30 sn · süren tur 15 sn · bitmiş sefer durur', () => {
    const simdi = Date.parse('2026-10-27T10:00:00.000Z');
    expect(ritimMs(sefer({ siradakiTur: '2026-10-27T10:00:10.000Z' }), simdi)).toBe(10_000);
    expect(ritimMs(sefer({ siradakiTur: '2026-10-27T11:00:00.000Z' }), simdi)).toBe(30_000);
    expect(ritimMs(sefer({ siradakiTur: '2026-10-27T09:00:00.000Z' }), simdi)).toBe(1_000);
    expect(ritimMs(sefer({ turlar: [tur()] }), simdi)).toBe(15_000);
    expect(ritimMs(sefer(), simdi)).toBeNull();
    expect(ritimMs(sefer({ durum: 'BITTI', turlar: [tur()] }), simdi)).toBeNull();
  });
});

describe('kalıp kaydı', () => {
  it('on üç kalıbın hepsi kayıtlı; P01 (tp-sl-tur), P02 ve P03 (cagri) gerçek, öteki on biri dürüst yedek', () => {
    expect(TRAIN_KALIPLARI).toHaveLength(13);
    expect(Object.keys(KALIP_KAYDI).sort()).toEqual([...TRAIN_KALIPLARI].sort());
    const iskelet = TRAIN_KALIPLARI.filter(k => KALIP_KAYDI[k] === KalipIskeleti);
    expect(iskelet).toEqual(['ikili', 'sikisma', 'itki', 'kabul-ret']);
  });
  it('oynanırlık = kayıt: gerçek görünümü olan kalıp oynanır, iskelet ve tanınmayan oynanmaz', () => {
    // TRAIN-ESLIK K3 (dalga 2): `denetimli` dersin kalıbı kayıtlı (gerçek görünüm) ama Server yayına alana dek oynanmaz;
    // değişmez iki yönlü: oynanan kalıp iskelet değildir · iskelet kalıp oynanmaz.
    for (const k of TRAIN_KALIPLARI) {
      if (oynanirMi(k)) expect([k, KALIP_KAYDI[k] !== KalipIskeleti]).toEqual([k, true]);
      if (KALIP_KAYDI[k] === KalipIskeleti) expect([k, oynanirMi(k)]).toEqual([k, false]);
    }
    expect(oynanirMi('uydurma')).toBe(false);
    expect(oynanirMi('constructor')).toBe(false);
  });
  it('tanınmayan kalıp sessiz düşmez: görünüm yedek satırı çizer', () => {
    const baglam = { ders: { ...kart({ kalip: 'uydurma' }), nasilCalisir: [], sabitler: {} }, sefer: sefer(), tur: null, turAc: async () => null, kararVer: async () => null } as unknown as KalipBaglami;
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<KalipGorunumu baglam={baglam} />); });
    expect(r.root.findAllByProps({ testID: 'train-kalip-iskelet' }).length).toBeGreaterThan(0);
    expect(JSON.stringify(r.toJSON())).toContain(t('sk.train.kart.guncelle'));
  });
  it('kapalı tuş: oynanmayan kartta START yok, «güncelle» kapalı; oynanan kartta START', () => {
    const ac = jest.fn();
    const ciz = (k: ReturnType<typeof kart>) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => { r = ReactTestRenderer.create(<TrainDersKarti kart={k} ac={ac} />); });
      return r;
    };
    const kapali = ciz(kart({ id: 'P10', kalip: 'ikili' }));
    expect(kapali.root.findAllByProps({ testID: 'train-basla-P10' })).toHaveLength(0);
    const tus = kapali.root.findAllByProps({ testID: 'train-guncelle-P10' })[0];
    expect(tus.props.acik).toBe(false);
    // X82: uzun söz süre satırında kalmaz (kartın dışına taşıyordu); iOS `SKDersKarti` gibi tam genişlik.
    expect(tus.props.asgariYukseklik).toBe(44);
    for (let n = tus.parent; n; n = n.parent) {
      const stil = Object.assign({}, ...[n.props?.style].flat(5).filter(Boolean)) as { flexDirection?: string };
      expect(stil.flexDirection).not.toBe('row');
    }
    expect(JSON.stringify(kapali.toJSON())).toContain(t('sk.train.kart.guncelle'));
    const acik = ciz(kart());
    expect(acik.root.findAllByProps({ testID: 'train-basla-P02' }).length).toBeGreaterThan(0);
    expect(acik.root.findAllByProps({ testID: 'train-guncelle-P02' })).toHaveLength(0);
  });
});

describe('P02 karar (sunucu sayıları)', () => {
  it('seçili önizleme: seçilen → son risk → ilk; önizleme yoksa yok', () => {
    expect(seciliOnizleme(sinyal(), null)?.riskYuzde).toBe(2);
    expect(seciliOnizleme(sinyal(), 1)?.riskYuzde).toBe(1);
    expect(seciliOnizleme(sinyal({ risk: null }), null)?.riskYuzde).toBe(1);
    expect(seciliOnizleme(sinyal({ onizleme: null }), 1)).toBeNull();
  });
  it('giriş gövdesi: kesme yalnız değiştiyse', () => {
    const s = sinyal();
    expect(girisKarari(s, onizleme(2), null)).toEqual({ riskYuzde: 2 });
    expect(girisKarari(s, onizleme(2), 'close')).toEqual({ riskYuzde: 2 });
    expect(girisKarari(s, onizleme(2), 'k1')).toEqual({ riskYuzde: 2, kesme: 'k1' });
  });
});

// ── Dil: kaynakta okunan her anahtar iki dilde var ─────────────────────────

describe('dil tablosu', () => {
  it('Train kaynağının okuduğu her anahtar EN ve TR tabloda', () => {
    const kok = path.resolve(__dirname, '..');
    const dosyalar = ['TrainKoku.tsx', 'DersListesi.tsx', 'DersOynatici.tsx', 'bilesen.tsx', 'bicim.ts', 'servis.ts', 'kalip/KalipSinyal.tsx', 'kalip/kayit.tsx'];
    const anahtarlar = new Set<string>();
    for (const d of dosyalar) {
      const s = fs.readFileSync(path.join(kok, d), 'utf8');
      for (const m of s.matchAll(/(?<![.\w])(?:t|tf|cogulTf)\('([a-zA-Z][\w.]+)'/g)) anahtarlar.add(m[1]);
      for (const m of s.matchAll(/dilAnahtari="([\w.]+)"/g)) anahtarlar.add(m[1]);
      for (const m of s.matchAll(/'(sk\.[\w.]+)'/g)) anahtarlar.add(m[1]);
    }
    const eksik = [...anahtarlar].filter(k => !(k in DIL_TABLOSU.en) || !(k in DIL_TABLOSU.tr));
    expect(anahtarlar.size).toBeGreaterThan(50);
    expect(eksik).toEqual([]);
  });
});

// ── Ekranlar ─────────────────────────────────────────────────────────────

const Yigin = createNativeStackNavigator();
const KokEkrani = () => <TrainKoku altPay={0} />;
let son: ReactTestRenderer.ReactTestRenderer | undefined;

const kur = async (ilk: 'Kok' | 'SkTrainDersler' | 'SkTrainDers', params?: object) => {
  const ref = createNavigationContainerRef<Record<string, object | undefined>>();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer ref={ref}>
        <Yigin.Navigator initialRouteName="Kok" screenOptions={{ headerShown: false }}>
          <Yigin.Screen name="Kok" component={KokEkrani} />
          {rotalar.ekranlar.map(e => (
            <Yigin.Screen key={e.ad} name={e.ad} component={e.component} options={e.options} />
          ))}
        </Yigin.Navigator>
      </NavigationContainer>,
    );
  });
  if (ilk !== 'Kok') {
    await act(async () => {
      (ref.navigate as (ad: string, p?: object) => void)(ilk, params);
    });
  }
  await act(async () => {
    await new Promise(res => setImmediate(res));
  });
  son = r;
  return { r, ref };
};
const yazilar = (r: ReactTestRenderer.ReactTestRenderer): string[] =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));

afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  api.get.mockReset();
  api.post.mockReset();
  yurut.mockClear();
  mockI18n.language = 'en';
});

describe('Train kökü', () => {
  it('bayrak kapalı (kodsuz 404) → NOT OPEN ON THIS SERVER; PRACTICE ve HELP yine çizilir; sahte sayı yok', async () => {
    api.get.mockResolvedValue({ error: { status: 404, message: 'Not Found' } });
    const { r } = await kur('Kok');
    const m = yazilar(r);
    expect(m).toContain('NOT OPEN ON THIS SERVER');
    expect(r.root.findAllByProps({ testID: 'train-pratik' }).length).toBeGreaterThan(0);
    expect(r.root.findAllByProps({ testID: 'train-yardim' }).length).toBeGreaterThan(0);
    expect(r.root.findAllByProps({ testID: 'train-sayaclar' })).toHaveLength(0);
    expect(m.join(' ')).not.toMatch(/Not Found/);
  });
  it('ağ yok → OFFLINE (TR: ÇEVRİMDIŞI)', async () => {
    mockI18n.language = 'tr';
    api.get.mockRejectedValue(new Error('Invalid URL'));
    const { r } = await kur('Kok');
    expect(yazilar(r)).toContain('ÇEVRİMDIŞI · BAĞLI DEĞİL');
  });
  it('dolu: bugünün dersi + yollar + sayaçlar (0 seri → DAY ONE); MASTERCLASS 0 → çizilmez; CTA LESSONS yoluna', async () => {
    api.get.mockResolvedValue({ data: home() });
    const { r } = await kur('Kok');
    const m = yazilar(r);
    expect(api.get).toHaveBeenCalledWith('/sk/train/home');
    expect(m).toEqual(expect.arrayContaining(['Pick your risk', 'Survive 30 trades', 'Foundations', '1/7', '3', '72', 'DAY ONE', '15M CANDLES · 30 ROUNDS']));
    expect(r.root.findAllByProps({ testID: 'train-ustalik' })).toHaveLength(0);
    await act(async () => {
      r.root.findAllByProps({ testID: 'train-bugun-tus' })[0].props.basildi();
    });
    expect(yurut).toHaveBeenCalledWith('trainDersler', expect.anything());
  });
});

describe('ders listesi', () => {
  it('kartlar sunucudan; süzgeç sunucuda (?yol=); START oynatıcıyı iter', async () => {
    api.get.mockImplementation(async (yol: string) => {
      if (yol.startsWith('/sk/train/dersler')) return { data: [kart(), kart({ id: 'P01', baslik: 'Locked one', oyuncuDurumu: 'kilitli', kosul: 'Not yet: finish P02' })] };
      if (yol === '/sk/train/yollar') return { data: { yollar: home().yollar, ustalik: home().ustalik } };
      return { error: { status: 500 } };
    });
    const { r } = await kur('SkTrainDersler');
    const m = yazilar(r);
    expect(m).toEqual(expect.arrayContaining(['Pick your risk', 'Locked one', 'Not yet: finish P02', 'ALL 2', 'FOUNDATIONS']));
    expect(r.root.findAllByProps({ testID: 'train-basla-P01' })).toHaveLength(0);
    await act(async () => {
      r.root.findAllByProps({ testID: 'train-suzgec-temel' })[0].props.onPress();
    });
    await act(async () => { await new Promise(res => setImmediate(res)); });
    expect(api.get).toHaveBeenCalledWith('/sk/train/dersler?yol=temel');
  });
});

describe('oynatıcı + P02', () => {
  it('START → sefer açılır; P02 teklifi sunucunun çipleriyle; giriş POST /tur/:id/karar', async () => {
    const acik = sefer({ turlar: [tur({ id: 'g', durum: 'BEKLIYOR' })] });
    api.get.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02') return { data: { ...kart(), nasilCalisir: ['Rule is written'], sabitler: {} } };
      if (yol === '/sk/train/sefer/s1') return { data: acik };
      if (yol === '/sk/train/sinyaller') return { data: [sinyal({ tur: tur({ id: 'g', durum: 'BEKLIYOR' }) })] };
      return { error: { status: 500 } };
    });
    api.post.mockImplementation(async (yol: string) => {
      if (yol === '/sk/train/dersler/P02/sefer') return { data: acik };
      if (yol === '/sk/train/tur/g/karar') return { data: tur({ id: 'g' }) };
      return { error: { status: 500 } };
    });
    const { r } = await kur('SkTrainDers', { id: 'P02' });
    expect(yazilar(r)).toContain('› Rule is written');
    await act(async () => {
      r.root.findAllByProps({ testID: 'train-basla' })[0].props.basildi();
    });
    await act(async () => { await new Promise(res => setImmediate(res)); });
    expect(api.post).toHaveBeenCalledWith('/sk/train/dersler/P02/sefer', {});
    const m = yazilar(r);
    expect(m).toEqual(expect.arrayContaining(['ROUND 1 / 30', 'RULE · 20-CANDLE BREAKOUT', '1%', '2%', 'Opens after 5 trades · now 2/5']));
    await act(async () => {
      r.root.findAllByProps({ testID: 'train-p02-giris' })[0].props.basildi();
    });
    await act(async () => { await new Promise(res => setImmediate(res)); });
    expect(api.post).toHaveBeenCalledWith('/sk/train/tur/g/karar', { karar: { riskYuzde: 2 } });
  });
  it('RN X66 · oynanmayan kalıp: START kapalı «güncelle», sefer açılmaz; AÇIK seferde yedek satır, yeni sefer kapalı', async () => {
    // R-8: P09 artık oynanır — «oynanmayan kalıp» örneği P10 `ikili` (yazılmamış ders).
    const detay = { ...kart({ id: 'P10', kalip: 'ikili', oyuncuDurumu: 'acik' }), nasilCalisir: ['x'], sabitler: {} };
    api.get.mockResolvedValue({ data: detay });
    const { r } = await kur('SkTrainDers', { id: 'P10' });
    const tus = r.root.findAllByProps({ testID: 'train-basla' })[0];
    expect(tus.props.acik).toBe(false);
    expect(tus.props.etiket).toBe(t('sk.train.kart.guncelle'));
    expect(api.post).not.toHaveBeenCalled();
    // iOS'ta açılmış sefer: görünür kalır, oyun değil yedek satır.
    api.get.mockImplementation(async (yol: string) => (yol.startsWith('/sk/train/dersler/') ? { data: { ...detay, oyuncuDurumu: 'devam' } } : { error: { status: 500 } }));
    api.post.mockResolvedValue({ data: sefer({ dersId: 'P10', durum: 'SURESI_DOLDU', turlar: [tur({ kalip: 'ikili', durum: 'SURESI_DOLDU' })] }) });
    const { r: r2 } = await kur('SkTrainDers', { id: 'P10' });
    const yeni = r2.root.findAllByProps({ testID: 'train-yeni-sefer' })[0];
    expect(yeni.props.acik).toBe(false);
    expect(yeni.props.etiket).toBe(t('sk.train.kart.guncelle'));
    expect(yazilar(r2)).toContain(t('sk.train.durum.suresiDoldu'));
  });
  it('RN X66 · kök: oynanmayan bugünün dersinde CTA kapalı «güncelle»', async () => {
    api.get.mockResolvedValue({ data: home({ bugununDersi: kart({ id: 'P18', kalip: 'akis' }) }) });
    const { r } = await kur('Kok');
    const tus = r.root.findAllByProps({ testID: 'train-bugun-tus' })[0];
    expect(tus.props.acik).toBe(false);
    expect(tus.props.etiket).toBe(t('sk.train.kart.guncelle'));
  });
  it('ders bulunamadı (kodlu 404) → dürüst boş satır', async () => {
    api.get.mockResolvedValue({ error: { status: 404, code: 'LESSON_NOT_FOUND' } });
    const { r } = await kur('SkTrainDers', { id: 'X' });
    expect(yazilar(r)).toContain('No lesson is open to play.');
  });
});

// ── Jest ağacı metni (kare değildir): `SK_KARE_YAZ=1` ile karne/train/ ─────
(process.env.SK_KARE_YAZ ? describe : describe.skip)('kare metni', () => {
  it('kök (dolu · kapalı) + liste + oynatıcı, EN ve TR', async () => {
    const satirlar: string[] = [];
    for (const dil of ['en', 'tr']) {
      mockI18n.language = dil;
      const cevap = async (yol: string) => {
        if (yol === '/sk/train/home') return { data: home() };
        if (yol.startsWith('/sk/train/dersler/')) return { data: { ...kart(), nasilCalisir: ['20-candle breakout, 15m'], sabitler: {} } };
        if (yol.startsWith('/sk/train/dersler')) return { data: [kart(), kart({ id: 'P01', baslik: 'Locked one', oyuncuDurumu: 'kilitli', kosul: 'Not yet: finish P02' })] };
        if (yol === '/sk/train/yollar') return { data: { yollar: home().yollar, ustalik: home().ustalik } };
        return { error: { status: 404 } };
      };
      api.get.mockImplementation(cevap);
      let { r } = await kur('Kok');
      satirlar.push(`## ${dil} · Train kökü (dolu, sunucu biçimli fikstür)`, ...yazilar(r));
      act(() => r.unmount());
      api.get.mockResolvedValue({ error: { status: 404 } });
      ({ r } = await kur('Kok'));
      satirlar.push(`## ${dil} · Train kökü (SK_TRAIN_ENABLED kapalı → kodsuz 404)`, ...yazilar(r));
      act(() => r.unmount());
      api.get.mockImplementation(cevap);
      ({ r } = await kur('SkTrainDersler'));
      satirlar.push(`## ${dil} · LESSONS listesi (kökün altında)`, ...yazilar(r));
      act(() => r.unmount());
      ({ r } = await kur('SkTrainDers', { id: 'P02' }));
      satirlar.push(`## ${dil} · oynatıcı (sefer yok, START)`, ...yazilar(r));
      act(() => r.unmount());
      son = undefined;
    }
    const hedef = path.resolve(__dirname, '../../../../../karne/train/kare-metni.txt');
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    fs.writeFileSync(hedef, `# Blok 519 · RN Train jest ağacı metni (KARE DEĞİLDİR; RN'de ios/ yok, Android SDK yok)\n${satirlar.join('\n')}\n`);
  });
});
