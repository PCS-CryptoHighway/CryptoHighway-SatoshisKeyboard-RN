/**
 * Haptik rolü (Blok 84) — açık `'medium'` çağrılarının iOS (56dc3e21) eşlemesi.
 *   · Tür kümesi iOS `UIImpactFeedbackGenerator` stilleriyle genişler: `rigid`
 *     (yenilgi töreni · LFA çıkarma), `soft` (Dōjō whiff); `hata` = iOS
 *     `HapticManager.fire(.error)` — rigid + 80 ms sonra rigid.
 *   · Seri gold talebi: başarı iOS `play(.success, haptic: .medium)`; hata
 *     iOS'ta haptiksiz (`guard await servis.talepEt() else { return }`).
 * Satır satır eşleme `tools/nobet/his_rol.py`de (iOS kaynağı + RN rolü + envanter).
 */
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const mockTalep = jest.fn();
jest.mock('../../src/services/skIlerleme/skIlerleme.service', () => ({
  denemeTekrarla: jest.fn(),
  seriOku: jest.fn(async () => ({ tur: 'hazir', veri: { claimDay: 3 } })),
  seriTalepEt: (...a: unknown[]) => mockTalep(...a),
  yolOku: jest.fn(async () => ({ tur: 'yok' })),
}));
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));

import { fx, eylemGunlugu } from '../../src/sk/fx/fx';
import { useGeriBildirimAyari } from '../../src/sk/fx/ayar';
import { his } from '../../src/sk/kabuk/his';
import { useSkIlerleme } from '../../src/store/skIlerlemeStore';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;
const turler = () => tetik.mock.calls.map(c => c[0]);

beforeEach(() => {
  tetik.mockClear();
  mockTalep.mockReset();
  eylemGunlugu.length = 0;
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: true });
});

describe('tür kümesi (iOS UIImpactFeedbackGenerator + HapticManager)', () => {
  it('rigid · soft kütüphanenin aynı adlı türüne gider', () => {
    fx.his('rigid');
    fx.his('soft');
    expect(turler()).toEqual(['rigid', 'soft']);
  });

  it("hata = iOS fire(.error): rigid, 80 ms sonra ikinci rigid", () => {
    jest.useFakeTimers();
    try {
      fx.his('hata');
      expect(turler()).toEqual(['rigid']);
      jest.advanceTimersByTime(79);
      expect(turler()).toEqual(['rigid']);
      jest.advanceTimersByTime(1);
      expect(turler()).toEqual(['rigid', 'rigid']);
    } finally {
      jest.useRealTimers();
    }
  });

  it('Haptic Feedback kapalıyken hata da susar', () => {
    useGeriBildirimAyari.setState({ his: false });
    jest.useFakeTimers();
    try {
      fx.his('hata');
      jest.advanceTimersByTime(200);
      expect(turler()).toEqual([]);
    } finally {
      jest.useRealTimers();
    }
  });

  it('kabuk his() bütün türleri geçirir, varsayılan light', () => {
    his();
    his('success');
    his('heavy');
    his('secim');
    expect(turler()).toEqual(['impactLight', 'notificationSuccess', 'impactHeavy', 'selection']);
  });
});

describe('seri gold talebi (iOS SKStreakKoku.talepEt)', () => {
  it('başarı: play(.success, haptic: .medium) → impactMedium + success sesi', async () => {
    useSkIlerleme.setState({ seri: { tur: 'hazir', veri: { claimDay: 3 } } as never, talepSuruyor: false });
    mockTalep.mockResolvedValue({ tur: 'tamam', veri: { gold: 10 } });
    await useSkIlerleme.getState().talepEt();
    expect(turler()[0]).toBe('impactMedium');
    expect(eylemGunlugu[0]).toEqual({ aile: 'sistem', ses: 'success' });
  });

  it('hata: iOS haptiksiz → hiçbir his yok', async () => {
    useSkIlerleme.setState({ seri: { tur: 'hazir', veri: { claimDay: 3 } } as never, talepSuruyor: false });
    mockTalep.mockResolvedValue({ tur: 'hata', hata: { tur: 'ag' } });
    await useSkIlerleme.getState().talepEt();
    expect(turler()).toEqual([]);
  });
});
