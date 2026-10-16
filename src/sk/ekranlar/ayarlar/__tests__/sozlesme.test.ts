/**
 * A-15 · yol ↔ Server (ve iOS) SÖZLEŞMESİ.
 *
 * 1. Bu dilimin REST çağrıları kaynaktan taranır (A-1'in `istemci-yollari`
 *    AST tarayıcısı) ve beklenen altı uçla BİREBİR olmalı — servis değişip
 *    test güncellenmezse kırmızı.
 * 2. Her uç Express rota tablosunda: commit'li anlık görüntü
 *    (`server-rotalar.json`) + CANLI Server kaynağı (`../Server`, salt okunur;
 *    yoksa ⚪ atlanır, yeşil sayılmaz).
 * 3. Şekil: Server'ın gövde/şema/enum'ları RN tiplerinin söylediğiyle aynı.
 * 4. iOS: ön ayar sayıları, konu sırası, LFA-only başlık listesi, madalya
 *    renkleri, şifre eşiği iOS kaynağıyla aynı (`../IOS`, salt okunur).
 */
import fs from 'fs';
import path from 'path';
import { KONULAR, RIZA_KAYNAGI, ISTATISTIK_BASLIKLARI, BASLIK_ADLARI } from '../servis';
import { ANAHTAR, KALITELER, ON_AYARLAR } from '../efekt';
import { EKRAN_KONULARI, KAYIT_GECIKMESI_MS, TEYIT_MS } from '../BildirimAyarlari';
import { EKRAN_KONU_KODLARI } from '../bildirimKonuKaydi';
import { saatDilimi } from '../dil';
import { MADALYA } from '../Istatistik';
import { kosullu, kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';

jest.mock('react-native-localize', () => ({ getTimeZone: jest.fn(() => 'Europe/Istanbul') }));
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

const KOK = path.resolve(__dirname, '../../../../..');
const SRC = path.join(KOK, 'src');
const { istemciYollari, eslesir } = require(path.join(SRC, 'services/__contract__/istemci-yollari'));
const { rotaTablosu } = require(path.join(SRC, 'services/__contract__/rotalar-uret'));
const anlik = require(path.join(SRC, 'services/__contract__/server-rotalar.json'));

const SERVER = process.env.SK_SERVER_DIR || path.resolve(KOK, '..', 'Server');
// iOS kökü filo kuralından (RN 357): `SK_IOS_KOK` → `SK_IOS_DIR` (takma ad) → ../IOS (`tools/jest/kardesRef.js`).
const IOS = kardesKaynak('IOS').kok;
const serverVar = fs.existsSync(path.join(SERVER, 'src', 'app.ts'));
const iosVar = fs.existsSync(path.join(IOS, 'CryptoHighway', 'Utils', 'EffectsSettings.swift'));
const sOku = (p: string) => fs.readFileSync(path.join(SERVER, p), 'utf8');
const iOku = (p: string) => fs.readFileSync(path.join(IOS, 'CryptoHighway', p), 'utf8');

const BEKLENEN = [
  'GET /notifications/preferences',
  'POST /notifications/preferences',
  'GET /notifications/consent/marketing',
  'POST /notifications/consent/marketing',
  'DELETE /notifications/consent/marketing',
  'GET /statistics/{}/{}',
];

type Cagri = { key: string | null; yer: string };
const cagrilar: Cagri[] = istemciYollari(SRC).filter((c: Cagri) => c.yer.startsWith('src/sk/ekranlar/ayarlar/'));

describe('A-15 REST yolları', () => {
  it('kaynaktaki çağrılar beklenen altı uçla birebir (fazlası/eksiği yok)', () => {
    expect(cagrilar.map(c => c.key).sort()).toEqual([...BEKLENEN].sort());
  });

  it('her uç commit’li Server rota tablosunda var', () => {
    const keys: string[] = anlik.rotalar.map((r: { key: string }) => r.key);
    for (const k of BEKLENEN) expect(keys.some(r => eslesir(k, r))).toBe(true);
  });

  kosullu(serverVar, 'Server')(`her uç CANLI Server kaynağında var (${SERVER})`, () => {
    const t = rotaTablosu(SERVER);
    expect(t.cozulemeyen).toEqual([]);
    const yok = BEKLENEN.filter(k => !t.rotalar.some((r: { key: string }) => eslesir(k, r.key)));
    expect(yok).toEqual([]);
  });
});

kosulluBlok(serverVar, 'Server')('A-15 Server şekilleri (canlı kaynak, salt okunur)', () => {
  it('NotificationTopic enum’u RN KONULAR ile aynı (SIGNAL dahil)', () => {
    const m = sOku('prisma/schema.prisma').match(/enum NotificationTopic \{([^}]*)\}/);
    expect(m).not.toBeNull();
    const enumlar = m![1].split(/\s+/).filter(Boolean);
    expect(enumlar).toEqual([...KONULAR]);
    expect(EKRAN_KONULARI.map(k => k.kod).every(k => enumlar.includes(k))).toBe(true);
  });

  it('SIGNAL varsayılan konularda ve kampanya süzgeci allowedTopics hasSome arıyor → ekranda olmayan konu KORUNMALI', () => {
    const s = sOku('src/features/notification/preference/preference.service.ts');
    expect(s).toMatch(/DEFAULT_ALLOWED_TOPICS[^;]*NotificationTopic\.SIGNAL/);
    expect(s).toMatch(/allowedTopics\s*=\s*\{\s*hasSome:/);
  });

  it('tercih gövdesi: pushEnabled · locale · timezone · allowedTopics', () => {
    const s = sOku('src/features/notification/preference/preference.schema.ts');
    const govde = s.match(/RequestSchema = z\.object\(\{\s*body: z\.object\(\{([\s\S]*?)\}\),/);
    expect(govde).not.toBeNull();
    const alanlar = [...govde![1].matchAll(/(\w+):/g)].map(x => x[1]);
    expect(alanlar).toEqual(['pushEnabled', 'locale', 'timezone', 'allowedTopics']);
  });

  it('locale ve timezone: RN HAM değeri gönderir; Server şeması kabul eder (Server-3 regex ya da Server-4 normalleştirici)', () => {
    const s = sOku('src/utils/time.ts');
    const lokal = require('react-native-localize');
    // RN dönüştürmez, uydurmaz: ne gelirse o (boşsa alan yok).
    for (const ham of ['Europe/Istanbul', 'UTC', 'GMT+03:00', '+03:00']) {
      lokal.getTimeZone.mockReturnValueOnce(ham);
      expect(saatDilimi()).toBe(ham);
    }
    lokal.getTimeZone.mockReturnValueOnce('');
    expect(saatDilimi()).toBeUndefined();
    if (s.includes('export const normalizeTimezone')) {
      // Server-4 (`sk-cihaz` 4811d5b6): ofset + IANA + UTC normalleşir; okunamayan 400.
      const eski = new RegExp(s.match(/const ESKI_TZ = \/(.+?)\/;/)![1]);
      const ofset = new RegExp(s.match(/const OFSET_TZ = \/(.+?)\/i;/)![1], 'i');
      const kabul = (tz: string) => eski.test(tz) || ofset.test(tz) || (() => {
        try { return Intl.DateTimeFormat('en-US', { timeZone: tz }).resolvedOptions().timeZone.length > 0; } catch { return false; }
      })();
      for (const ham of ['Europe/Istanbul', 'UTC', 'GMT+03:00', '+03:00', 'GMT']) expect(kabul(ham)).toBe(true);
      expect(s).toMatch(/timezoneSchema = z\.string\(\)\.transform/);
      expect(s).toMatch(/localeSchema = z\.string\(\)\.transform/);
    } else {
      // Server-3: eski regex — IANA `Bölge/Yer` geçer; ham `UTC`/ofset 400 alır
      // (Server-4 birleşene dek bilinen açık; RN yine uydurmaz).
      const rx = (ad: string) => new RegExp(s.match(new RegExp(`${ad} = z[\\s\\S]*?\\.regex\\(\\s*/(.+?)/,`))![1]);
      expect(rx('localeSchema').test('en-US')).toBe(true);
      expect(rx('localeSchema').test('tr-TR')).toBe(true);
      expect(rx('timezoneSchema').test('Europe/Istanbul')).toBe(true);
    }
  });

  it('rıza kaynağı Server CONSENT_SOURCES içinde; gövdeler `{ data }` sarmalı', () => {
    const s = sOku('src/features/notification/consent/marketing-consent.service.ts');
    const kaynaklar = s.match(/CONSENT_SOURCES = \[([^\]]*)\]/)![1];
    expect(kaynaklar).toContain(`'${RIZA_KAYNAGI}'`);
    expect(sOku('src/features/notification/consent/marketing-consent.controller.ts')).toMatch(/json\(\{ data:/);
    expect(sOku('src/features/notification/preference/preference.controller.ts')).toMatch(/json\(\{ data:/);
  });

  it('istatistik gövdesi ÇIPLAK (`data` sarmalı yok) — apiClient iki biçimi de açar; başlık listesi Server’ın switch’inde', () => {
    expect(sOku('src/features/statistics/statistics.controller.ts')).toMatch(/res\.json\(result\)/);
    const servis = sOku('src/features/statistics/statistics.service.ts');
    for (const b of Object.keys(BASLIK_ADLARI)) expect(servis).toContain(`case '${b}':`);
    expect(servis).toMatch(/return \{ daily, weekly, monthly, allTime, sealed \}/);
  });
});

kosulluBlok(iosVar, 'IOS')('A-15 iOS kaynağı (salt okunur)', () => {
  const blok = (metin: string, ad: string) => {
    const i = metin.indexOf(`var ${ad}:`);
    expect(i).toBeGreaterThan(-1);
    return metin.slice(i, metin.indexOf('\n    }\n', i));
  };
  const sayilar = (metin: string, ad: string) => {
    const b = blok(metin, ad);
    const harita: Record<string, number> = {};
    for (const m of b.matchAll(/case ((?:\.\w+(?:,\s*)?)+):\s*return\s+([0-9.]+)/g)) {
      for (const c of m[1].split(',')) harita[c.trim().slice(1)] = Number(m[2]);
    }
    const varsayilan = b.match(/default:\s*return\s+([0-9.]+)/);
    return KALITELER.map(q => harita[q] ?? (varsayilan ? Number(varsayilan[1]) : NaN));
  };

  it('EffectQuality: intensity · maxFPS · renderScale · energyRank · döküm adedi birebir', () => {
    const e = iOku('Utils/EffectsSettings.swift');
    expect(sayilar(e, 'intensity')).toEqual(KALITELER.map(q => ON_AYARLAR[q].intensity));
    expect(sayilar(e, 'maxFPS')).toEqual(KALITELER.map(q => ON_AYARLAR[q].maxFPS));
    expect(sayilar(e, 'renderScale')).toEqual(KALITELER.map(q => ON_AYARLAR[q].renderScale));
    expect(sayilar(e, 'energyRank')).toEqual(KALITELER.map(q => ON_AYARLAR[q].energyRank));
    const dokum = Object.fromEntries([...e.matchAll(/case \.(\w+):\s*return d\("\w+", (\d+)\)/g)].map(m => [m[1], Number(m[2])]));
    expect(KALITELER.map(q => dokum[q])).toEqual(KALITELER.map(q => ON_AYARLAR[q].dokum));
    expect([...e.matchAll(/^\s*case (\w+)$/gm)].map(m => m[1])).toEqual([...KALITELER]);
  });

  it('EffectQuality.config kanal matrisi birebir', () => {
    const b = blok(iOku('Utils/EffectsSettings.swift'), 'config');
    const matris: Record<string, Record<string, boolean>> = {};
    for (const m of b.matchAll(/case ((?:\.\w+(?:,\s*)?)+):[\s\S]*?EffectsConfig\(([^)]*)\)/g)) {
      const k = Object.fromEntries([...m[2].matchAll(/(\w+):\s*(true|false)/g)].map(x => [x[1], x[2] === 'true']));
      for (const c of m[1].split(',')) matris[c.trim().slice(1)] = k;
    }
    for (const q of KALITELER) expect(ON_AYARLAR[q].config).toEqual(matris[q]);
  });

  it('EffectsSettings anahtarları iOS’unkiyle aynı', () => {
    const e = iOku('Utils/EffectsSettings.swift');
    const ios = Object.fromEntries([...e.matchAll(/static let k(\w+)\s*=\s*"([^"]+)"/g)].map(m => [m[1], m[2]]));
    const rn = Object.values(ANAHTAR).sort();
    expect(Object.values(ios).sort()).toEqual(rn);
  });

  it('bildirim konuları: ekran sırası ve kayıt kodları iOS’la aynı; gecikme 1.2 sn, teyit 2 sn', () => {
    const v = iOku('Components/Settings/NotificationsSettingsView.swift');
    // Ekran sırası: `topicRow(title: AppLocale.t("…"), …, isOn: $topicX)` — MARKETING
    // rıza kapılı `Binding(get: { topicMarketing && consentVM.granted }`.
    const satirlar = [...v.matchAll(/topicRow\(\s*title: AppLocale\.t\("([^"]+)"\),[\s\S]*?isOn: (?:\$(\w+)|Binding\(\s*get: \{ (\w+) &&)/g)].map(
      m => ({ baslik: m[1], durum: m[2] ?? m[3] }),
    );
    expect(satirlar.map(x => x.baslik)).toEqual(EKRAN_KONULARI.map(k => k.baslik));
    // Kayıt kodu (IOS-SIGNAL 97acf88a): `ekranHali` sözlüğü `"SYSTEM": topicSystem` —
    // kod, satırın bağlı olduğu `@State`ten bulunur (başlık → durum → kod).
    const i = v.indexOf('private var ekranHali: BildirimEkranHali {');
    expect(i).toBeGreaterThan(-1);
    const sozluk = v.slice(i, v.indexOf('])', i));
    const kodu = Object.fromEntries([...sozluk.matchAll(/"([A-Z]+)": (\w+),/g)].map(m => [m[2], m[1]]));
    expect(satirlar.map(x => ({ kod: kodu[x.durum], baslik: x.baslik }))).toEqual(EKRAN_KONULARI.map(k => ({ kod: k.kod, baslik: k.baslik })));
    expect([...sozluk.matchAll(/"([A-Z]+)":/g)].map(m => m[1])).toEqual([...EKRAN_KONU_KODLARI]);
    // Çizim yolu aynı eşlemeyi geri okur (`topicSystem = hal.konular["SYSTEM"]`).
    const ciz = Object.fromEntries([...v.matchAll(/(\w+) = hal\.konular\["([A-Z]+)"\]/g)].map(m => [m[1], m[2]]));
    expect(ciz).toEqual(kodu);
    // Gövde ekrandan KURULMAZ: tek kapı `kayit.kayitGovdesi`, POST listesi `govde.allowedTopics`.
    expect(v).not.toMatch(/selectedTopics/);
    expect(v).toMatch(/guard let govde = kayit\.kayitGovdesi\(ekran: ekranHali\) else \{ return \}/);
    expect(v).toMatch(/allowedTopics: govde\.allowedTopics/);
    expect(v).toMatch(/now\(\) \+ 1\.2, execute: work/);
    expect(v).toMatch(/now\(\) \+ 2\.0\)/);
    expect([KAYIT_GECIKMESI_MS, TEYIT_MS]).toEqual([1200, 2000]);
    // iOS NotificationType += SIGNAL (97acf88a) — RN KONULAR (Server enum'u) ile aynı küme.
    const tur = iOku('Extensions&Enums/NotificationType.swift');
    expect([...tur.matchAll(/case \w+ = "([A-Z]+)"/g)].map(m => m[1]).sort()).toEqual([...KONULAR].sort());
    expect(iOku('Components/Settings/MarketingConsentSheet.swift')).toMatch(/grant\(source: "SETTINGS"\)/);
  });

  it('istatistik: LFA-only başlık listesi ve görünen adlar iOS’la aynı', () => {
    const v = iOku('ViewModel/StatisticsViewModel.swift');
    expect(v).toMatch(/showLaunchOnlyTitles\s*\?\s*\["lfa"\]/);
    expect([...ISTATISTIK_BASLIKLARI]).toEqual(['lfa']);
    for (const [k, ad] of Object.entries(BASLIK_ADLARI)) expect(v).toContain(`case "${k}": return "${ad}"`);
  });

  it('madalya renkleri iOS Color.swift ile aynı; şifre eşiği min 8', () => {
    const c = iOku('Extensions&Enums/Color.swift');
    expect(MADALYA.gumus).toBe(`#${c.match(/madalyaGumusHex = "([0-9A-F]{6})"/)![1]}`);
    expect(MADALYA.bronz).toBe(`#${c.match(/madalyaBronzHex = "([0-9A-F]{6})"/)![1]}`);
    expect(iOku('Components/Common/PasswordPolicy.swift')).toMatch(/raw\.count >= 8/);
  });
});
