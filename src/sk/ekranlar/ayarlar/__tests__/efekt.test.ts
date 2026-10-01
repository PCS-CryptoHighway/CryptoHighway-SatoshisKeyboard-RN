/**
 * A-15 · efekt deposu — iOS `EffectsSettings` / `EffectQuality` davranışı.
 * Ön ayar SAYILARININ iOS kaynağına eşliği `sozlesme.test.ts`te.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ANAHTAR,
  KALITELER,
  ON_AYARLAR,
  OZEL,
  VARSAYILAN,
  __tuketicileriSifirla,
  efektDegerleri,
  efektTuketicisiKaydet,
  onAyarlaEslesir,
  tuketiciVarMi,
  useEfektAyarlari,
} from '../efekt';

const sifirla = async () => {
  await AsyncStorage.clear();
  useEfektAyarlari.setState({ ...VARSAYILAN, yuklendi: false });
  __tuketicileriSifirla();
};
const bekle = () => new Promise(r => setTimeout(r, 0));

beforeEach(sifirla);

it('hiç yazılmamış: iOS getter varsayılanları (hepsi açık · 1.0 · NATIVE · %100 · sayaç kapalı · max)', async () => {
  await useEfektAyarlari.getState().yukle();
  expect(efektDegerleri()).toEqual(VARSAYILAN);
  expect(onAyarlaEslesir(VARSAYILAN, 'max')).toBe(true);
});

it('altı ön ayar, iOS sırasıyla; ultra enerji 6', () => {
  expect([...KALITELER]).toEqual(['lowPower', 'performance', 'balanced', 'medium', 'max', 'ultra']);
  expect(ON_AYARLAR.ultra.energyRank).toBe(6);
});

it('ön ayar seçmek dokuz anahtarı yazar, sayaç ve hareketi DEĞİŞTİRMEZ, custom’a düşmez', async () => {
  const s = useEfektAyarlari.getState();
  s.ayarla('fpsCounter', true);
  s.ayarla('motion', false); // iOS: hareket satırı markCustom çağırır
  expect(useEfektAyarlari.getState().quality).toBe(OZEL);
  useEfektAyarlari.getState().onAyarSec('lowPower');
  const d = efektDegerleri();
  expect(d.quality).toBe('lowPower');
  expect(d).toMatchObject({ ...ON_AYARLAR.lowPower.config, intensity: 0.5, maxFPS: 30, renderScale: 0.5 });
  expect(d.fpsCounter).toBe(true);
  expect(d.motion).toBe(false);
  await bekle();
  expect(await AsyncStorage.getItem(ANAHTAR.quality)).toBe('lowPower');
  expect(await AsyncStorage.getItem(ANAHTAR.maxFPS)).toBe('30');
  expect(await AsyncStorage.getItem(ANAHTAR.renderScale)).toBe('0.5');
});

it('bireysel kontrol ön ayardan sapınca kalite custom (iOS markCustom); FPS sayacı sapmaz', () => {
  const s = useEfektAyarlari.getState();
  s.onAyarSec('balanced');
  useEfektAyarlari.getState().ayarla('fpsCounter', true);
  expect(useEfektAyarlari.getState().quality).toBe('balanced');
  useEfektAyarlari.getState().ayarla('glow', false);
  expect(useEfektAyarlari.getState().quality).toBe(OZEL);
});

it('aynı değeri yeniden seçmek hiçbir şey değiştirmez (iOS segmented guard)', () => {
  useEfektAyarlari.getState().onAyarSec('max');
  useEfektAyarlari.getState().ayarla('maxFPS', 0);
  expect(useEfektAyarlari.getState().quality).toBe('max');
});

it('yükleme uzlaştırması: eski kalite etiketi canlı değerlerle çelişirse ETİKET custom olur, değerler değişmez', async () => {
  await AsyncStorage.multiSet([[ANAHTAR.quality, 'lowPower']]); // fps/scale yazılmamış → NATIVE/%100
  await useEfektAyarlari.getState().yukle();
  const d = efektDegerleri();
  expect(d.quality).toBe(OZEL);
  expect(d.maxFPS).toBe(0);
  expect(d.renderScale).toBe(1);
  expect(await AsyncStorage.getItem(ANAHTAR.quality)).toBe(OZEL);
});

it('sınırlar iOS getter’ı gibi: şiddet ≤0 → 1 · render scale [0.5, 1]', async () => {
  await AsyncStorage.multiSet([[ANAHTAR.quality, OZEL], [ANAHTAR.intensity, '0'], [ANAHTAR.renderScale, '0.2']]);
  await useEfektAyarlari.getState().yukle();
  expect(efektDegerleri()).toMatchObject({ intensity: 1, renderScale: 0.5 });
});

it('tüketici kaydı: bugün hiçbir kanalın Android tüketicisi yok; kayıt olunca açılır', () => {
  expect(tuketiciVarMi('motion')).toBe(false);
  efektTuketicisiKaydet('motion');
  expect(tuketiciVarMi('motion')).toBe(true);
  expect(tuketiciVarMi('glow')).toBe(false);
});
