/**
 * X94 · X76 R8 kalanı: Classic gizli sekmeler (LFA · Profile) başlık + geri taşır,
 * alt çubuk geldiğin sekmeyi seçili çizer. Rol kuralı: iki gizli sekme aynı yol.
 */
import React from 'react';
import { readFileSync } from 'fs';
import { join } from 'path';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { BackHandler } from 'react-native';

const mockNavigate = jest.fn();
let mockOdak: (() => void | (() => void)) | null = null;
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useFocusEffect: (f: () => void | (() => void)) => {
    mockOdak = f;
  },
}));

import {
  GIZLI_SEKMELER,
  GORUNUR_SEKMELER,
  GizliSekmeBasligi,
  GizliSekmeSaglayici,
  gorunurSekme,
} from '../src/navigations/gizliSekme';
import en from '../src/localization/locales/en.json';
import tr from '../src/localization/locales/tr.json';

const kok = join(__dirname, '..');
const oku = (y: string) => readFileSync(join(kok, y), 'utf8');

beforeEach(() => {
  mockNavigate.mockClear();
  mockOdak = null;
});

describe('seçili sekme', () => {
  it('görünür sekmede o sekme, gizli sekmede geldiğin sekme', () => {
    expect(gorunurSekme('ModulePro', 'Activity')).toBe('ModulePro');
    expect(gorunurSekme('LFA', 'Activity')).toBe('Activity');
    expect(gorunurSekme('Profile', 'ModulePro')).toBe('ModulePro');
    expect(gorunurSekme(undefined, 'ModuleMain')).toBe('ModuleMain');
  });

  it('TerminalNavigator: her gizli sekme düğmesiz, odak dinleyicisi ve bağlam bağlı', () => {
    const s = oku('src/navigations/TerminalNavigator.tsx');
    for (const ad of GIZLI_SEKMELER) {
      const blok = s.slice(s.indexOf(`name="${ad}"`), s.indexOf('/>', s.indexOf(`name="${ad}"`)));
      expect(blok).toContain('tabBarButton: () => null');
    }
    for (const ad of GORUNUR_SEKMELER) expect(s).toContain(`name="${ad}"`);
    expect(s).toMatch(/screenListeners=\{[\s\S]*?focus:[\s\S]*?setAktifSekme\(route\.name\)[\s\S]*?setSonGorunur/);
    expect(s).toContain('<GizliSekmeSaglayici value={gizliBaglam}>');
    // Altı etiket/ikonun hepsi `secili` ile çizilir (focused tek başına gizli sekmede kördür).
    expect(s.match(/const acik = focused \|\| secili === '(Activity|ModuleMain|ModulePro)'/g)).toHaveLength(6);
  });
});

describe('başlık + geri (rol: iki gizli sekme kökü)', () => {
  it.each([
    ['src/screens/LFAScreen/index.tsx', /<GizliSekmeBasligi baslik=\{t\('lfa\.screen\.title'\)\} \/>/],
    ['src/screens/Profiles/ProfileScreen/index.tsx', /<GizliSekmeBasligi baslik=\{tKok\('sidebar\.profile'\)\} \/>/],
  ])('%s başlığı çizer', (yol, desen) => {
    expect(oku(yol)).toMatch(desen);
  });

  it('başlık metinleri mevcut onaylı bayt (yeni TR yok)', () => {
    expect(en.lfa.screen.title).toBe('LFA - Laser Focus Again');
    expect(tr.lfa.screen.title).toBe('LFA - Laser Focus Again');
    expect(en.sidebar.profile).toBe('Profile');
    expect(tr.sidebar.profile).toBe('Profil');
  });

  it('bağlam yoksa (SK Dōjō · SK yığını) hiçbir şey çizmez', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<GizliSekmeBasligi baslik="LFA - Laser Focus Again" />);
    });
    expect(r.toJSON()).toBeNull();
    expect(mockOdak).toBeNull(); // navigasyon kancası hiç çağrılmadı
  });

  it('Classic bağlamında başlık çizer, geri geldiğin sekmeye döner', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(
        <GizliSekmeSaglayici value={{ son: 'Activity' }}>
          <GizliSekmeBasligi baslik="Profil" />
        </GizliSekmeSaglayici>,
      );
    });
    expect(JSON.stringify(r.toJSON())).toContain('Profil');
    act(() => {
      r.root.findByProps({ testID: 'gizli-sekme-geri' }).props.onPress();
    });
    expect(mockNavigate).toHaveBeenCalledWith('Activity');
  });

  it('Android geri tuşu da geldiğin sekmeye döner ve olayı yutar', () => {
    const ekle = jest.spyOn(BackHandler, 'addEventListener');
    act(() => {
      ReactTestRenderer.create(
        <GizliSekmeSaglayici value={{ son: 'ModulePro' }}>
          <GizliSekmeBasligi baslik="LFA - Laser Focus Again" />
        </GizliSekmeSaglayici>,
      );
    });
    const temizle = mockOdak!();
    expect(ekle).toHaveBeenCalledWith('hardwareBackPress', expect.any(Function));
    const dinleyici = ekle.mock.calls[ekle.mock.calls.length - 1][1] as () => boolean;
    expect(dinleyici()).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith('ModulePro');
    expect(typeof temizle).toBe('function');
    ekle.mockRestore();
  });
});
