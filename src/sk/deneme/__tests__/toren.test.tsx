/**
 * Blok 279 (T6 RN) — deneme sinemaları (açılım + bitiş) + Equip + tören kapısı.
 * iOS ikizi Blok 269 (T5) `SKDenemeToreni` · `SKDenemeTorenKapisi` · `SKKlavyeKusanma`.
 *
 *   C1 tören başka törenle aynı anda açılmaz: sıra bekler (kaybolmaz), sessizlikte açılır;
 *      açıkken bayrak öteki otomatik açılışları susturur (`otomatikSessiz`)
 *   C2 Equip → TEK `POST /sk/keyboard/equip` `{keyboardId}`; başarı `['sk-path', uid]` bayatlatır ve kapanır
 *   C3 404 → düğmenin yerinde satır; ikinci istek yok, yerel kuşanma yok, yenileme yok
 *   C4 EN = iOS T5 EN (`Localizable.strings`) ve web `fx:*` · `forge:tier.look.*` · `terminalScreen:server.closed`
 *      (Blok 293'ten beri istisnasız); TR onay 27+28: 22 satır çivili, onaysız defter boş; iOS TR 22/22 bayt bayt;
 *   G1 (268) ilk cevap hiçbir şey göstermez (dedektör tüketicisinde de)
 */
import React from 'react';

let mockDil = 'en';
jest.mock('i18next', () => ({
  get language() {
    return mockDil;
  },
  exists: () => false,
  t: (k: string) => k,
}));
jest.mock('react-native-reanimated', () => ({
  ...require('react-native-reanimated/mock'),
  makeMutable: (v: unknown) => ({ value: v }),
  // Resmi sahtede yok; sinemalar azaltılmış hareketi sorar.
  useReducedMotion: () => false,
}));
jest.mock('../../../services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock('../../../store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: { uid: 'u-1' } }),
}));

import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiClient } from '../../../services/apiClient';
import { yolDurumuCoz } from '../../../services/skIlerleme/skIlerleme.service';
import { useTorenKuyrugu } from '../../ekranlar/ilerleme/durum';
import { otomatikSessiz } from '../../ekranlar/gunlukDonus/kapilar';
import { SkDenemeToreniKatmani } from '../SkDenemeToreni';
import { denemeTorenKapisi, useDenemeToreni } from '../toren';
import { denemeToreniBayragi } from '../torenBayragi';
import { KUSANMA_YOLU } from '../kusanma';
import type { DenemeYolKaynagi } from '../useDenemeYolu';
import vektor from '../__vektor__/gecis.json';
import en from '../dil/en.json';
import tr from '../dil/tr.json';

const post = apiClient.post as jest.Mock;
const get = apiClient.get as jest.Mock;

const kaynak = (trial: unknown, simdiIso: string): DenemeYolKaynagi => ({
  hal: { tur: 'hazir', veri: yolDurumuCoz({ steps: [], progress: { done: 0, total: 5 }, serverNow: simdiIso, trial })! },
  okunduguAnMs: Date.parse(simdiIso),
});
const vaka = (ad: string) => {
  const v = vektor.gecis.find(g => g.ad.startsWith(ad));
  if (!v) throw new Error(`vektörde yok: ${ad}`);
  return v;
};
/** Vektörün iki cevabını sırayla tüketiciye verir (oyun saati = cevabın `serverNow`ı). */
const iki = (ad: string) => {
  const v = vaka(ad);
  const s = useDenemeToreni.getState();
  s.isle(kaynak(v.onceki, v.oncekiSimdi as string), Date.parse(v.oncekiSimdi as string));
  const k = kaynak(v.yeni, v.simdi);
  // Uygulamada cevap okunduğu an cihaz saatidir; testte cihaz saati cevabın anına kurulur.
  jest.setSystemTime(Date.parse(v.simdi));
  s.isle(k, Date.parse(v.simdi));
  sonKaynak = k;
  return v;
};
let sonKaynak: DenemeYolKaynagi | undefined;

/** İstek zinciri (kus → servis → apiClient) birkaç mikro görevdir; sahte saatte de akar. */
const bosalt = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const yazi = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join('')).join('|');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id).length > 0;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  if (!n) throw new Error(`düğme yok: ${id}`);
  await act(async () => {
    n.props.onPress();
    await bosalt();
  });
};

let qc: QueryClient;
/** Her test kendi ağacını söker (açık kalan katman bir sonraki testin gösterimini kapardı). */
const agaclar: ReactTestRenderer.ReactTestRenderer[] = [];
const ciz = (k?: DenemeYolKaynagi) => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <SkDenemeToreniKatmani uid="u-1" kaynak={k ?? sonKaynak} />
      </QueryClientProvider>,
    );
  });
  agaclar.push(r);
  return r;
};

beforeEach(() => {
  jest.useFakeTimers();
  post.mockReset();
  get.mockReset();
  get.mockResolvedValue({ error: { status: 404, message: 'Not Found' } });
  useDenemeToreni.getState().sifirla();
  sonKaynak = undefined;
  useTorenKuyrugu.setState({ kuyruk: [] });
  denemeToreniBayragi.sondur();
  mockDil = 'en';
});
afterEach(() => {
  act(() => {
    agaclar.splice(0).forEach(a => {
      try {
        a.unmount();
      } catch {
        // test kendi söktü
      }
    });
  });
  jest.useRealTimers();
});

describe('G1 tüketici', () => {
  it('G1 ilk cevap tören açmaz (12. dakikada açılan uygulama olmuşu oynatmaz)', () => {
    const v = vaka('G2 dakika 10');
    useDenemeToreni.getState().isle(kaynak(v.yeni, v.simdi), Date.parse(v.simdi));
    expect(useDenemeToreni.getState().gosterim).toBeNull();
    const r = ciz();
    expect(var_(r, 'deneme-toren-acilim')).toBe(false);
  });
  it('G1 aynı kaynak iki kez işlenmez; ikinci cevap açılım doğurur', () => {
    const v = iki('G2 dakika 10');
    expect(useDenemeToreni.getState().gosterim?.acilim).toEqual(v.beklenen.acilim);
    const g = useDenemeToreni.getState().gosterim;
    useDenemeToreni.getState().isle(kaynak(v.yeni, v.simdi), Date.parse(v.simdi));
    expect(useDenemeToreni.getState().gosterim).toBe(g);
  });
});

describe('C1 tek tören', () => {
  it('C1 başka tören açıkken açılmaz, sıra bekler; tören bitince 2 sn içinde açılır', () => {
    useTorenKuyrugu.getState().ekle({ id: 'x', ust: 'U', baslik: 'B', aciklama: 'A', renk: { rol: 'vurgu' }, kilometreTasi: false });
    iki('G2 dakika 10');
    const r = ciz();
    expect(var_(r, 'deneme-toren-acilim')).toBe(false);
    expect(denemeToreniBayragi.aktif()).toBe(false);
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(var_(r, 'deneme-toren-acilim')).toBe(false);
    expect(useDenemeToreni.getState().gosterim).not.toBeNull();
    act(() => {
      useTorenKuyrugu.getState().kapat();
    });
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(var_(r, 'deneme-toren-acilim')).toBe(true);
    expect(denemeToreniBayragi.aktif()).toBe(true);
  });
  it('C1 açıkken bayrak öteki otomatik açılışları susturur; kapanınca bayrak iner, gösterim temizlenir', async () => {
    iki('G2 dakika 10');
    const r = ciz();
    expect(var_(r, 'deneme-toren-acilim')).toBe(true);
    expect(otomatikSessiz()).toBe(false);
    expect(denemeTorenKapisi.ac()).toBe(false);
    await bas(r, 'deneme-sonra');
    expect(var_(r, 'deneme-toren-acilim')).toBe(false);
    expect(denemeToreniBayragi.aktif()).toBe(false);
    expect(otomatikSessiz()).toBe(true);
    expect(useDenemeToreni.getState().gosterim).toBeNull();
  });
  it('C1 açılım metni sunucunun satırından: dakika `unlocked[].atMs`, kalan süre oyun saatiyle', () => {
    iki('G2 dakika 10');
    const r = ciz();
    expect(yazi(r)).toContain('MINUTE 10 · TRIAL KEYBOARD UNLOCKED');
    // vektör: cevap 08:10:01, endsAt 08:30:00 → 19:59 (web `fmtClock` saniye yukarı)
    expect(yazi(r)).toContain('Fun modules only · 19:59 left');
  });
  it('C1 söküm bayrağı indirir (bayrak sızarsa bütün törenler susar)', () => {
    iki('G2 dakika 10');
    const r = ciz();
    expect(denemeToreniBayragi.aktif()).toBe(true);
    act(() => r.unmount());
    expect(denemeToreniBayragi.aktif()).toBe(false);
  });
  it('C1 bitiş sineması da aynı kapıdan; Keep playing kapatır', async () => {
    iki('G3 ended false→true');
    const r = ciz();
    expect(var_(r, 'deneme-toren-bitis')).toBe(true);
    expect(denemeToreniBayragi.aktif()).toBe(true);
    act(() => {
      jest.advanceTimersByTime(4300);
    });
    await bas(r, 'deneme-devam');
    expect(var_(r, 'deneme-toren-bitis')).toBe(false);
    expect(denemeToreniBayragi.aktif()).toBe(false);
  });
});

describe('C2 Equip', () => {
  it('C2 Equip → tek POST /sk/keyboard/equip {keyboardId}; çift basış ikinci istek değil; başarı yolu bayatlatır', async () => {
    let coz!: (v: unknown) => void;
    post.mockImplementation(() => new Promise(r => (coz = r)));
    const v = iki('G2 dakika 10');
    const r = ciz();
    const bayat = jest.spyOn(qc, 'invalidateQueries');
    await bas(r, 'deneme-kusan');
    await bas(r, 'deneme-kusan');
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(KUSANMA_YOLU, { keyboardId: v.beklenen.acilim!.keyboardId });
    expect(KUSANMA_YOLU).toBe('/sk/keyboard/equip');
    await act(async () => {
      coz({ data: { equipped: null, keyboards: [] }, error: undefined });
      await bosalt();
    });
    expect(bayat).toHaveBeenCalledWith({ queryKey: ['sk-path', 'u-1'] });
    expect(var_(r, 'deneme-toren-acilim')).toBe(false);
    expect(post).toHaveBeenCalledTimes(1);
  });
  it('C2 klavye id yoksa Equip çizilmez (ölü tuş yok)', () => {
    iki('G2 dakika 10');
    const g = useDenemeToreni.getState().gosterim!;
    useDenemeToreni.setState({ gosterim: { ...g, acilim: { ...g.acilim!, keyboardId: null } } });
    const r = ciz();
    expect(var_(r, 'deneme-toren-acilim')).toBe(true);
    expect(var_(r, 'deneme-kusan')).toBe(false);
  });
});

describe('C3 404 satırı', () => {
  it('C3 kodsuz 404 (slot bayrağı kapalı) → kapalı satırı, düğme yok, ikinci istek yok, yenileme yok', async () => {
    post.mockResolvedValue({ data: undefined, error: { status: 404, message: 'Not Found' } });
    iki('G2 dakika 10');
    const r = ciz();
    const bayat = jest.spyOn(qc, 'invalidateQueries');
    await bas(r, 'deneme-kusan');
    expect(var_(r, 'deneme-kusan')).toBe(false);
    expect(yazi(r)).toContain('The game server has the terminal closed right now.');
    expect(post).toHaveBeenCalledTimes(1);
    expect(bayat).not.toHaveBeenCalled();
    expect(var_(r, 'deneme-toren-acilim')).toBe(true);
  });
  it('C3 kodlu 404 (klavye yok) → sunucunun satırı', async () => {
    post.mockResolvedValue({ error: { status: 404, code: 'KEYBOARD_NOT_FOUND', message: 'Keyboard not found' } });
    iki('G2 dakika 10');
    const r = ciz();
    await bas(r, 'deneme-kusan');
    expect(yazi(r)).toContain('Keyboard not found');
    expect(var_(r, 'deneme-kusan')).toBe(false);
  });
  it('C3 ret 409 → sunucunun satırı; ağ yok → ağ satırı', async () => {
    post.mockResolvedValueOnce({ error: { status: 409, code: 'TRIAL_ENDED', message: 'This trial keyboard has gone back to the Quantum Reforge' } });
    iki('G2 dakika 10');
    let r = ciz();
    await bas(r, 'deneme-kusan');
    expect(yazi(r)).toContain('This trial keyboard has gone back to the Quantum Reforge');
    act(() => r.unmount());
    useDenemeToreni.getState().sifirla();
    post.mockResolvedValueOnce({ error: { message: 'Network error' } });
    iki('G2 dakika 10');
    r = ciz();
    await bas(r, 'deneme-kusan');
    expect(yazi(r)).toContain(en['sk.deneme.kusan.ag']);
  });
});

// ── C4 · söz ──────────────────────────────────────────────────────────────────────────────
const KOK = path.resolve(__dirname, '../../../..');
const LOC = 'CryptoHighway/Localization/%s.lproj/Localizable.strings';
const iosAdaylari = [
  process.env.SK_DENEME_TOREN_IOS,
  process.env.SK_IOS_KOK,
  process.env.SK_IOS_DIR,
  path.resolve(KOK, '..', 'IOS'),
  path.resolve(KOK, '..', 'IOS-deneme-269'),
].filter((x): x is string => !!x && fs.existsSync(x));
/**
 * iOS T5 sözü çalışma ağacından değil DALDAN okunur (iOS worktree'leri aynı ref'leri paylaşır): varsayılan
 * `origin/sk-ios-deneme-269` (onay 27 sonrası 17a3a287), env `SK_DENEME_TOREN_IOS_REF`. Okunamazsa ⚪.
 */
const IOS_REF = process.env.SK_DENEME_TOREN_IOS_REF || 'origin/sk-ios-deneme-269';
const gitOrtami = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const iosOku = (kok: string, goreli: string): string | null => {
  try {
    return execFileSync('git', ['-C', kok, 'show', `${IOS_REF}:${goreli}`], { env: gitOrtami, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
};
/** T5 sözünü o ref'te taşıyan ilk iOS kökü. */
const iosKok = iosAdaylari.find(k => (iosOku(k, LOC.replace('%s', 'en')) ?? '').includes('"sk.deneme.acilim.kusan"'));
const { cogulMetinleri, cogulYolu } = require('../../../../tools/jest/cogulMetin');
/** iOS tablosu + çoğul tablosu (`cogul_okuyucu` C1: çoğul biçimi olan anahtar da okunur). */
const strings = (kok: string, dil: string): Record<string, string> => {
  const yol = LOC.replace('%s', dil);
  const t = iosOku(kok, yol) ?? '';
  const duz = Object.fromEntries([...t.matchAll(/^"([^"]+)" = "((?:[^"\\]|\\.)*)";/gm)].map(m => [m[1], m[2]]));
  const sozluk = iosOku(kok, cogulYolu(yol));
  return { ...duz, ...(sozluk ? cogulMetinleri(sozluk) : {}) };
};

// Web kardeşi (iOS/Server yardımcısının dışında): kök VE ref kendi env'inden (`kardes_ref` K2).
const WEB = process.env.SK_DENEME_WEB_KOK || path.resolve(KOK, '..', 'CryptoHighwayApp');
// Web Blok 293 (`w-beat-247` 6a4113c) bitiş sinemasını Quantum Reforge adıyla yazdı → ad yasası istisnası kalktı.
const WEB_REF = process.env.SK_DENEME_WEB_REF || 'origin/w-beat-247';
const webJson = (f: string): Record<string, string> | null => {
  const ortam = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  try {
    return JSON.parse(execFileSync('git', ['-C', WEB, 'show', `${WEB_REF}:src/i18n/en/${f}.json`], { env: ortam, encoding: 'utf8' }));
  } catch {
    return null;
  }
};
const webler = { fx: webJson('fx'), forge: webJson('forge'), terminalScreen: webJson('terminalScreen') };
const webVar = Object.values(webler).every(Boolean);

const KADEMELER = ['standard', 'paragon', 'ancient', 'legendary', 'ancient-legendary', 'primal', 'pal'];
/** RN anahtarı → (web dosyası, web anahtarı) — iOS `sk_deneme_toreni_guard` `SOZ` ile aynı. */
const SOZ: Record<string, [keyof typeof webler, string]> = {
  'sk.deneme.acilim.aria': ['fx', 'trialUnlock.aria'],
  'sk.deneme.acilim.replay': ['fx', 'trialUnlock.replay'],
  'sk.deneme.acilim.dakika': ['fx', 'trialUnlock.minute'],
  'sk.deneme.acilim.kalan': ['fx', 'trialUnlock.timeLeft'],
  'sk.deneme.acilim.kusan': ['fx', 'trialUnlock.equip'],
  'sk.deneme.acilim.sonra': ['fx', 'trialUnlock.later'],
  'sk.deneme.bitis.baslik': ['fx', 'trialEnd.title'],
  'sk.deneme.bitis.besdakika': ['fx', 'trialEnd.fiveMinutesUp'],
  'sk.deneme.bitis.dakika30': ['fx', 'trialEnd.minute30'],
  'sk.deneme.bitis.aiarti': ['fx', 'trialEnd.aiPlus'],
  'sk.deneme.bitis.aisifir': ['fx', 'trialEnd.aiZero'],
  'sk.deneme.bitis.orsagit': ['fx', 'trialEnd.goToForge'],
  'sk.deneme.bitis.devam': ['fx', 'trialEnd.keepPlaying'],
  'sk.deneme.bitis.kendin': ['fx', 'trialEnd.ownStay'],
  'sk.deneme.kusan.kapali': ['terminalScreen', 'server.closed'],
  ...Object.fromEntries(KADEMELER.map(k => [`sk.deneme.gorunum.${k}`, ['forge', `tier.look.${k}`]])),
};
/**
 * Onay 27 (`DENETIM-TR-ONAY-27-2026-10-15.md`) 21 satır + onay 28 (`DENETIM-TR-ONAY-28-2026-10-15.md`) `aria` =
 * 22/22 ONAY (başka göz; KARAR 81 c): hiçbiri defterde OLMAMALI ve TR değeri burada çivili (kayarsa 🔴).
 */
const ONAY_27_28: Record<string, string> = {
  'sk.deneme.acilim.replay': 'DENEME TEKRARI · BEŞ DAKİKA',
  'sk.deneme.acilim.dakika': '%d. DAKİKA · DENEME KLAVYESİ AÇILDI',
  'sk.deneme.acilim.kalan': 'Yalnız Fun modülleri · %@ kaldı',
  'sk.deneme.acilim.kusan': 'Kuşan',
  'sk.deneme.acilim.sonra': 'Sonra',
  'sk.deneme.bitis.baslik': 'Deneme biter',
  'sk.deneme.bitis.besdakika': 'BEŞ DAKİKA DOLDU',
  'sk.deneme.bitis.dakika30': '30. DAKİKA',
  'sk.deneme.bitis.aiarti': 'Geri mi istiyorsun? Reforge et. Standard\'ın şimdiden +%d.',
  'sk.deneme.bitis.aisifir': 'Geri mi istiyorsun? Reforge et. Standard\'ın +0\'da bekliyor.',
  'sk.deneme.bitis.orsagit': 'Quantum Reforge\'a git',
  'sk.deneme.bitis.devam': 'Oynamaya devam et',
  'sk.deneme.bitis.kendin': 'Kendi klavyelerin olduğu gibi kalır.',
  'sk.deneme.kusan.kapali': 'Oyun sunucusu terminali şu an kapalı tutuyor.',
  'sk.deneme.gorunum.standard': 'Solmuş plastik, ışık yok.',
  'sk.deneme.gorunum.paragon': 'Metal bir kenar ve tuşların arasında soluk bir amber ışıltı.',
  'sk.deneme.gorunum.ancient': 'Yıpranmış koyu metal, sabit bir ışık.',
  'sk.deneme.gorunum.legendary': 'Metale kazınmış kod satırları; ışık satırların içinden okunur.',
  'sk.deneme.gorunum.ancient-legendary': 'Aynı satırlar koyu metale işlenmiş; oyuklardan sabit, güçlü bir ışık gelir.',
  'sk.deneme.gorunum.primal': 'Çatlaklardan kalp atışı gibi atan bir ışık.',
  'sk.deneme.gorunum.pal': 'İçindekini zor tutuyor; her ek yerinden kor sızıyor.',
  'sk.deneme.acilim.aria': '%@ deneme klavyesi açıldı',
};
const yerTutucusuz = (s: string) => s.replace(/\{\{\w+\}\}|%@|%d/g, '•');
const TABLO = { en: en as Record<string, string>, tr: tr as Record<string, string> };
const ONAYSIZ = path.join(KOK, 'tools/i18n/deneme279_onaysiz_tr.txt');

describe('C4 söz', () => {
  const iosIt = iosKok ? it : it.skip;
  iosIt(`${iosKok ? '' : '⚪ ÖLÇÜLEMEDİ (../IOS T5 yok) · '}C4 EN = iOS T5 EN (Localizable), TR = iOS TR 22/22 bayt bayt`, () => {
    const ie = strings(iosKok!, 'en');
    const it_ = strings(iosKok!, 'tr');
    for (const k of Object.keys(SOZ)) {
      expect([k, TABLO.en[k]]).toEqual([k, ie[k]]);
      // iOS 17a3a287 (onay 27+28): 22/22 TR bayt bayt, atlama yok.
      expect([k, TABLO.tr[k]]).toEqual([k, it_[k]]);
    }
    expect(TABLO.en['sk.deneme.kusan.ag']).toBe(ie['errors.auth.network']);
    expect(TABLO.tr['sk.deneme.kusan.ag']).toBe(it_['errors.auth.network']);
  });
  iosIt(`${iosKok ? '' : '⚪ ÖLÇÜLEMEDİ (../IOS T5 yok) · '}his: birincil düğme medium, ikincil light (iOS T5 SKDenemeDugmesi)`, () => {
    const ios = iosOku(iosKok!, 'CryptoHighway/SK/Rehber/SKDenemeToreni.swift') ?? '';
    expect(ios).toContain('SFXManager.shared.haptic(birincil ? .medium : .light)');
    const rn = fs.readFileSync(path.resolve(__dirname, '../SkDenemeToreni.tsx'), 'utf8');
    expect(rn).toMatch(/if \(birincil\) fx\.his\('medium'\);\s*else fx\.his\('light'\);/);
  });
  const webIt = webVar ? it : it.skip;
  webIt(`${webVar ? '' : '⚪ ÖLÇÜLEMEDİ (../CryptoHighwayApp yok) · '}C4 EN = web EN (w-beat-247, Blok 293 sonrası istisnasız)`, () => {
    for (const [k, [f, w]] of Object.entries(SOZ)) {
      expect([k, yerTutucusuz(TABLO.en[k] ?? '')]).toEqual([k, yerTutucusuz(webler[f]![w] ?? '')]);
    }
  });
  it('C4 onay 27+28: 22 satır onaylı — defter boş, TR çivili değerde; tören her sözü okur', () => {
    const defter = new Set(
      fs.readFileSync(ONAYSIZ, 'utf8').split('\n').map(s => s.split('#')[0].trim()).filter(Boolean),
    );
    const toren = fs.readFileSync(path.resolve(__dirname, '../SkDenemeToreni.tsx'), 'utf8');
    expect(Object.keys(ONAY_27_28).sort()).toEqual(Object.keys(SOZ).sort());
    expect([...defter]).toEqual([]);
    for (const k of Object.keys(SOZ)) {
      expect([k, !!TABLO.en[k]]).toEqual([k, true]);
      expect([k, TABLO.tr[k], defter.has(k)]).toEqual([k, ONAY_27_28[k], false]);
      if (!k.startsWith('sk.deneme.gorunum.')) expect([k, toren.includes(`'${k}'`)]).toEqual([k, true]);
    }
    expect(toren.includes("'sk.deneme.gorunum.'")).toBe(true);
    expect(toren.includes("'sk.deneme.kusan.ag'")).toBe(true);
  });
  it('C4 TR tören metni çizer (TR tablosu)', () => {
    mockDil = 'tr';
    iki('G2 dakika 10');
    const r = ciz();
    expect(yazi(r)).toContain(tr['sk.deneme.acilim.sonra'].toLocaleUpperCase('tr'));
    expect(yazi(r)).toContain(tr['sk.deneme.acilim.kusan'].toLocaleUpperCase('tr'));
    expect(yazi(r)).toContain('10. DAKİKA · DENEME KLAVYESİ AÇILDI');
  });
});
