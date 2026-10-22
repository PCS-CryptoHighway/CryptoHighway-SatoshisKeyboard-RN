/**
 * Haptik rolü (Blok 86) — `'light'` / argümansız çağrıların iOS (7ffed752) eşlemesi.
 *   · LFA kuşanma başarısı: iOS `LFAViewModel.equipItem` → `playEquip(tier:itemCode:)`
 *     (tier merdiveni + kimlik sting'i) ve `HapticManager.fire(.success)` (heavy + 80 ms
 *     sonra success). Hiss kancada: üç RN yolu (yük sheet'i · LFA · donanım) aynı.
 *     Çıkarma: `playEnhanced(.unequip)` + `fire(.rigid)`.
 *   · StreakHub nabzı: iOS `.onChange(of: currentStreak)` — boş → değer çalar,
 *     açılıştaki hazır değer (onChange ilk değeri görmez) çalmaz.
 *   · Sessiz düğme: iOS geri / kapatma haptiksiz (`GuestEntryView` "his:[YOK]").
 *   · Günlük tahsil reddi: iOS `play(.dismiss, haptic: .light)`.
 * Satır satır eşleme `tools/nobet/his_rol.py`de (K-L · R-L · T).
 */
import React from 'react';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const mockEquip = jest.fn();
const mockUnequip = jest.fn();
jest.mock('../../src/services/inventory/inventory.service', () => ({
  getLFAGameItems: jest.fn(),
  getEquippedLFAItems: jest.fn(),
  equipItem: (...a: unknown[]) => mockEquip(...a),
  unequipItem: (...a: unknown[]) => mockUnequip(...a),
}));
jest.mock('../../src/services/lfa/lfa.service', () => ({
  getLfaBadgeStatus: jest.fn(),
  getLfaBadgeSlot: jest.fn(),
  selectLfaBadgePassive: jest.fn(),
}));
jest.mock('../../src/store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: { uid: 'u1' } }),
}));
const mockTahsil = jest.fn();
jest.mock('../../src/sk/ekranlar/ilerleme/servis', () => ({
  ...jest.requireActual('../../src/sk/ekranlar/ilerleme/servis'),
  gunlukTahsilEt: (...a: unknown[]) => mockTahsil(...a),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fx, eylemGunlugu } from '../../src/sk/fx/fx';
import { useGeriBildirimAyari } from '../../src/sk/fx/ayar';
import { useEquipItem, useUnequipItem } from '../../src/hook/LFA/lfa.hook';
import { useGununNabzi } from '../../src/sk/ekranlar/ilerleme/StreakHubEkrani';
import { SessizDugme } from '../../src/sk/uyanis/ekran/parcalar';
import { useGunlukDurumu } from '../../src/sk/ekranlar/ilerleme/durum';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;
const turler = () => tetik.mock.calls.map(c => c[0]);

beforeEach(() => {
  tetik.mockClear();
  mockEquip.mockReset();
  mockUnequip.mockReset();
  mockTahsil.mockReset();
  eylemGunlugu.length = 0;
  useGeriBildirimAyari.setState({ ses: true, his: true, yuklendi: true });
});

const zamanla = (f: () => void) => {
  jest.useFakeTimers();
  try {
    f();
  } finally {
    jest.useRealTimers();
  }
};

describe('fx — iOS HapticManager.fire(.success) ve playEquip(tier:itemCode:)', () => {
  it('agirBasari = heavy, 80 ms sonra notificationSuccess', () => {
    zamanla(() => {
      fx.his('agirBasari');
      expect(turler()).toEqual(['impactHeavy']);
      jest.advanceTimersByTime(79);
      expect(turler()).toEqual(['impactHeavy']);
      jest.advanceTimersByTime(1);
      expect(turler()).toEqual(['impactHeavy', 'notificationSuccess']);
    });
  });

  it('STANDARD = equip sesi + medium · PARAGON = equipParagon + heavy', () => {
    zamanla(() => {
      fx.kusanma('STANDARD');
      fx.kusanma('PARAGON');
      jest.advanceTimersByTime(1000);
    });
    expect(turler()).toEqual(['impactMedium', 'impactHeavy']);
    expect(eylemGunlugu.map(e => e.ses)).toEqual(['equip', 'equipParagon']);
  });

  it('ANCIENT = heavy · 150 ms success · kimlik eşyasında 400 ms light', () => {
    zamanla(() => {
      fx.kusanma('ANCIENT', 'TETSU_ANVIL');
      expect(turler()).toEqual(['impactHeavy']);
      jest.advanceTimersByTime(150);
      expect(turler()).toEqual(['impactHeavy', 'notificationSuccess']);
      jest.advanceTimersByTime(250);
      expect(turler()).toEqual(['impactHeavy', 'notificationSuccess', 'impactLight']);
    });
  });

  it('PRIMAL = heavy · 120 success · 260 heavy · kimlikte 750 success; kimliksiz eşyada sting yok', () => {
    zamanla(() => {
      fx.kusanma('PRIMAL_ANCIENT', 'BUSHIDO_ENSO_BRUSH');
      jest.advanceTimersByTime(1000);
    });
    expect(turler()).toEqual(['impactHeavy', 'notificationSuccess', 'impactHeavy', 'notificationSuccess']);
    tetik.mockClear();
    zamanla(() => {
      fx.kusanma('ANCIENT', 'LFA_PLAIN_ITEM');
      jest.advanceTimersByTime(1000);
    });
    expect(turler()).toEqual(['impactHeavy', 'notificationSuccess']);
  });
});

describe('LFA kuşanma kancası (iOS LFAViewModel — hiss başarıda, üç yolda aynı)', () => {
  // Blok 264: `agirBasari` success'i 80 ms sonra kurar (HAPTIK.tetikle setTimeout). Gerçek saatle yük altında
  // `mutateAsync` 80 ms'yi aşınca bildirim beklentiye girer ya da sonraki testin içine sızar (kararsız kırmızı).
  // Saat sahte: 80 ms testte açıkça ilerletilir, test sonunda bekleyen zamanlayıcı kalmaz.
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  const kur = () => {
    const ref: { equip?: ReturnType<typeof useEquipItem>; unequip?: ReturnType<typeof useUnequipItem> } = {};
    const Kanca = () => {
      ref.equip = useEquipItem();
      ref.unequip = useUnequipItem();
      return null;
    };
    const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    act(() => {
      ReactTestRenderer.create(
        <QueryClientProvider client={qc}>
          <Kanca />
        </QueryClientProvider>,
      );
    });
    return ref;
  };

  it('kuşanma: gövde yalnız userItemId + slot; başarıda playEquip(medium) + agirBasari', async () => {
    mockEquip.mockResolvedValue({});
    const ref = kur();
    await act(async () => {
      await ref.equip!.mutateAsync({ userItemId: 'e1', slot: 1, level: 0, itemCode: 'X' });
    });
    expect(mockEquip).toHaveBeenCalledWith('u1', { userItemId: 'e1', slot: 1, gameSlug: 'lfa' });
    expect(turler()).toEqual(['impactMedium', 'impactHeavy']);
    act(() => jest.advanceTimersByTime(79));
    expect(turler()).toEqual(['impactMedium', 'impactHeavy']);
    act(() => jest.advanceTimersByTime(1));
    expect(turler()).toEqual(['impactMedium', 'impactHeavy', 'notificationSuccess']);
  });

  it('kuşanma hatası: hiçbir his yok', async () => {
    mockEquip.mockRejectedValue(new Error('x'));
    const ref = kur();
    await act(async () => {
      await ref.equip!.mutateAsync({ userItemId: 'e1', slot: 1, level: 0, itemCode: 'X' }).catch(() => undefined);
    });
    act(() => jest.advanceTimersByTime(1000));
    expect(turler()).toEqual([]);
  });

  it('çıkarma başarısı: unequip sesi + rigid', async () => {
    mockUnequip.mockResolvedValue({});
    const ref = kur();
    await act(async () => {
      await ref.unequip!.mutateAsync(2);
    });
    expect(turler()).toEqual(['rigid']);
    expect(eylemGunlugu).toEqual([{ aile: 'eylem', ses: 'unequip' }]);
  });
});

describe('StreakHub nabzı (iOS onChange)', () => {
  const Nabiz: React.FC<{ ham?: number }> = ({ ham }) => {
    useGununNabzi(ham);
    return null;
  };

  it('boş → değer çalar (ilk okuma)', () => {
    let r: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<Nabiz ham={undefined} />);
    });
    expect(turler()).toEqual([]);
    act(() => r.update(<Nabiz ham={5} />));
    expect(turler()).toEqual(['impactMedium']);
  });

  it('açılışta hazır değer çalmaz; değişince çalar; aynı değer ya da 0 çalmaz', () => {
    let r: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<Nabiz ham={5} />);
    });
    expect(turler()).toEqual([]);
    act(() => r.update(<Nabiz ham={5} />));
    act(() => r.update(<Nabiz ham={0} />));
    expect(turler()).toEqual([]);
    act(() => r.update(<Nabiz ham={6} />));
    expect(turler()).toEqual(['impactMedium']);
  });
});

describe('sessiz düğme (iOS geri / kapatma haptiksiz)', () => {
  const bas = (el: React.ReactElement) => {
    let r: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(el);
    });
    act(() => r!.root.findAll(n => n.props.testID === 'd' && typeof n.props.onPress === 'function')[0].props.onPress());
  };

  it('varsayılan light · hisTuru null → yok · medium · secim', () => {
    bas(<SessizDugme testID="d" etiket="a" basildi={() => undefined} />);
    bas(<SessizDugme testID="d" etiket="a" basildi={() => undefined} hisTuru={null} />);
    bas(<SessizDugme testID="d" etiket="a" basildi={() => undefined} hisTuru="medium" />);
    bas(<SessizDugme testID="d" etiket="a" basildi={() => undefined} hisTuru="secim" />);
    expect(turler()).toEqual(['impactLight', 'impactMedium', 'selection']);
  });
});

describe('günlük tahsil (iOS DailyChallengeViewModel.claim)', () => {
  it('success=false (zaten alındı / eşik yok): dismiss sesi + light', async () => {
    mockTahsil.mockResolvedValue({ tur: 'tamam', veri: { success: false } });
    useGunlukDurumu.setState({ tahsilEdiliyor: false });
    await useGunlukDurumu.getState().tahsilEt();
    expect(turler()).toEqual(['impactLight']);
    expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'dismiss' }]);
  });
});
