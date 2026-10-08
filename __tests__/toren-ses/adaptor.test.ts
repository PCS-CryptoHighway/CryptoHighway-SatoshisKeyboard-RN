/**
 * A-5 ses/haptik adaptörü — iOS `SFXManager` (e1f33f22) aynası.
 *   `fx.eylem(ActionSound, his?)` = `playEnhanced(_:haptic:)`
 *   `fx.sistem(SFX, his?)`        = `play(_:haptic:)`
 *   `fx.his(HapticEvent)`         = `haptic(_:)`
 * Ayar: `sfxEnabled` / `hapticEnabled` (yoksa AÇIK); ikisi bağımsız.
 * Kabuk `his()` ve paket `paketHissi()` adaptöre devreder (ray çipinin uyarı haptiği dahil).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { fx, eylemGunlugu } from '../../src/sk/fx/fx';
import { useGeriBildirimAyari, GERI_BILDIRIM_ANAHTARI } from '../../src/sk/fx/ayar';
import { his } from '../../src/sk/kabuk/his';
import { paketHissi } from '../../src/sk/paket/ortak';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;
const turler = () => tetik.mock.calls.map(c => c[0]);

beforeEach(async () => {
  tetik.mockClear();
  eylemGunlugu.length = 0;
  await AsyncStorage.clear();
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: false });
});

test('anahtar adları iOS ile aynı', () => {
  expect(GERI_BILDIRIM_ANAHTARI).toEqual({ ses: 'sfxEnabled', his: 'hapticEnabled' });
});

test('altı iOS haptik olayı doğru Android türüne düşer', () => {
  fx.his('light');
  fx.his('medium');
  fx.his('heavy');
  fx.his('success');
  fx.his('uyari');
  fx.his('secim');
  expect(turler()).toEqual(['impactLight', 'impactMedium', 'impactHeavy', 'notificationSuccess', 'notificationWarning', 'selection']);
});

test('eylem: ses + haptik birlikte (iOS playEnhanced(.select, haptic: .selectionChange))', () => {
  fx.eylem('select', 'secim');
  expect(eylemGunlugu).toEqual([{ aile: 'eylem', ses: 'select' }]);
  expect(turler()).toEqual(['selection']);
});

test('sistem: SFX ailesi ayrı kaydedilir (iOS play(.rare, haptic: .successPop))', () => {
  fx.sistem('rare', 'success');
  expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'rare' }]);
  expect(turler()).toEqual(['notificationSuccess']);
});

test('ses kapalı → ses düşer, haptik kalır', () => {
  useGeriBildirimAyari.setState({ ses: false });
  fx.eylem('error', 'uyari');
  expect(eylemGunlugu).toEqual([]);
  expect(turler()).toEqual(['notificationWarning']);
});

test('haptik kapalı → haptik düşer, ses kalır', () => {
  useGeriBildirimAyari.setState({ his: false });
  fx.eylem('win', 'heavy');
  fx.his('light');
  expect(eylemGunlugu).toEqual([{ aile: 'eylem', ses: 'win' }]);
  expect(tetik).not.toHaveBeenCalled();
});

test('yükleme: yazılmamış anahtar AÇIK, "false" KAPALI', async () => {
  await AsyncStorage.setItem('hapticEnabled', 'false');
  await useGeriBildirimAyari.getState().yukle();
  expect(useGeriBildirimAyari.getState()).toMatchObject({ ses: true, his: false, yuklendi: true });
});

test('ayarla: değeri yazar (iOS @AppStorage)', async () => {
  useGeriBildirimAyari.getState().ayarla('ses', false);
  expect(useGeriBildirimAyari.getState().ses).toBe(false);
  await new Promise(r => setImmediate(r));
  expect(await AsyncStorage.getItem('sfxEnabled')).toBe('false');
});

test('kabuk his() adaptöre devreder: ray çipinin uyarısı notificationWarning, haptik kapalıyken sessiz', () => {
  his('uyari');
  his('light');
  his();
  // Blok 79: argümansız his() iOS `hapticFeedback()` gibi .light (eskiden medium).
  expect(turler()).toEqual(['notificationWarning', 'impactLight', 'impactLight']);
  tetik.mockClear();
  useGeriBildirimAyari.setState({ his: false });
  his('uyari');
  expect(tetik).not.toHaveBeenCalled();
});

test('paketHissi adaptöre devreder (heavy dahil) ve ayara uyar', () => {
  paketHissi('heavy');
  expect(turler()).toEqual(['impactHeavy']);
  tetik.mockClear();
  useGeriBildirimAyari.setState({ his: false });
  paketHissi('light');
  expect(tetik).not.toHaveBeenCalled();
});
