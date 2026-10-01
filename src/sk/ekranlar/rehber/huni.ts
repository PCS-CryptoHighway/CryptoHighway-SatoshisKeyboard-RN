/**
 * Onboarding hunisi (A-23) — iOS `FunnelTelemetry`nin Onboarding'in kullandığı
 * iki olayı: `onboarding_page_view` (ix) · `onboarding_done` (how: skip|finish, ix).
 *
 * ═══ KANAL: POST /logs/error — `/analytics/events` DEĞİL ═══
 * Parite listesi (§1.3 #70) "`/analytics/events`" yazıyordu; iOS kaynağı ölçüldü:
 * Onboarding `FunnelTelemetry.shared.emit` çağırır ve o hat `/logs/error`a gider
 * (public, token İSTEMEZ, Authorization TAŞIMAZ). Server huni raporu da üst yarıyı
 * oradan okur (`funnel.service.ts` FUNNEL_STEPS: `onboarding_page_view`).
 *
 * ═══ GİZLİLİK SÖZLEŞMESİ (iOS ile aynı) ═══
 * Gider: olay adı (KAPALI tip), ix/how (KAPALI değerler), platform, OS sürümü,
 * build, çevrimiçi, süreç-ömrü `sid`, süreç başından saniye `t`, anonim
 * `install_id`, olay kimliği `eid`. Gitmez: uid, e-posta, token, isim — `userId`
 * alanı hiç yazılmaz; istek Authorization başlığı taşımaz.
 * Zarf Server `ui-log.schema.ts` `.strict()` üst alanlarıyla birebir
 * (message · appVersion · locale · userAgent · meta).
 *
 * ═══ DAYANIKLILIK ═══
 * Önce kuyruğa (AsyncStorage), sonra gönderim. 4xx = şema hatası → düşer;
 * 5xx · 429 · ağ yok · API adresi yok → kuyrukta kalır (iOS `send` kuralı).
 * Kuyruk tavanı 60 (iOS `maxQueued`), en eski düşer. `dedupe` süreç ömrü.
 *
 * ⚠ Bu, Android'in GENEL huni hattı değildir — yalnız bu ekranın iki olayı.
 *   Genel hat (app_launch, auth_step …) doğunca bu dosya ona devredilir; kurulum
 *   kimliği anahtarı (`chw.installId`) ve kuyruk anahtarı iOS adlarıyla aynıdır
 *   ki devirde kimlik bölünmesin.
 * iOS'un `mem_free`/`mem_used` alanları burada YOK (bellek ölçümü bu dilimde kurulmadı).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';
import { getBuildNumber } from 'react-native-device-info';
import * as RNLocalize from 'react-native-localize';
import { API_URL } from '@env';
import pkg from '../../../../package.json';

export type HuniOlayi = 'onboarding_page_view' | 'onboarding_done';
type Ozellik = { ix?: `${number}`; how?: 'skip' | 'finish' };

export const YOL = '/logs/error';
export const KURULUM_ANAHTARI = 'chw.installId';
export const KUYRUK_ANAHTARI = 'chw.funnelTelemetry.pending';
export const KUYRUK_TAVANI = 60;
export const KURULUM_BASLIGI = 'X-Install-Id';

/** RFC 4122 v4 biçimi (iOS `UUID().uuidString` gibi büyük harf). */
const uuid = (): string =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
    .replace(/[xy]/g, c =>
      // y = varyant (8, 9, a, b) — bit işlemi yok (eslint `no-bitwise`).
      (c === 'x' ? Math.floor(Math.random() * 16) : 8 + Math.floor(Math.random() * 4)).toString(16),
    )
    .toUpperCase();

const BASLANGIC = Date.now();
const SID = uuid().slice(0, 8);
const gorulen = new Set<string>();

type Ortam = { taban: () => string | undefined; getir: typeof fetch };
let ortam: Ortam = { taban: () => API_URL, getir: (...a) => fetch(...a) };
/** Test kapısı: taban adres + fetch değiştirilir (üretimde çağrılmaz). */
export const huniOrtami = (o: Partial<Ortam>) => {
  ortam = { ...ortam, ...o };
};
let kurulumSozu: Promise<string> | null = null;
/** Test kapısı: süreç-ömrü durumunu (dedupe kümesi, bellekteki kurulum kimliği) sıfırlar. */
export const huniSifirla = () => {
  gorulen.clear();
  kurulumSozu = null;
};
/** Kurulum kimliğinin TEK üretim noktası (iOS `installIdLock`: iki kimlik doğmasın). */
export const kurulumKimligi = (): Promise<string> => {
  kurulumSozu ??= (async () => {
    const var_ = await AsyncStorage.getItem(KURULUM_ANAHTARI);
    if (var_) return var_;
    const yeni = uuid();
    await AsyncStorage.setItem(KURULUM_ANAHTARI, yeni);
    return yeni;
  })().catch(e => {
    kurulumSozu = null;
    throw e;
  });
  return kurulumSozu;
};

export type Zarf = {
  message: string;
  appVersion: string;
  locale?: string;
  userAgent: string;
  meta: Record<string, string>;
};

export const zarfKur = async (olay: HuniOlayi, ozellik: Ozellik): Promise<Zarf> => {
  const [kurulum, ag] = await Promise.all([kurulumKimligi(), NetInfo.fetch().catch(() => null)]);
  const meta: Record<string, string> = {
    event: olay,
    platform: Platform.OS,
    os: String(Platform.Version),
    build: String(getBuildNumber?.() ?? '?'),
    online: ag?.isConnected ? '1' : '0',
    sid: SID,
    t: String(Math.max(0, Math.min(Math.floor((Date.now() - BASLANGIC) / 1000), 86_400))),
    install_id: kurulum,
    eid: uuid(),
    dbg: __DEV__ ? '1' : '0',
  };
  for (const [k, v] of Object.entries(ozellik)) if (v !== undefined) meta[k] = v;
  return {
    message: `funnel ${olay}`,
    appVersion: pkg.version,
    locale: RNLocalize.getLocales?.()?.[0]?.languageTag,
    userAgent: `${Platform.OS} ${Platform.Version}`,
    meta,
  };
};

const kuyrukOku = async (): Promise<string[]> => {
  try {
    const ham = await AsyncStorage.getItem(KUYRUK_ANAHTARI);
    const d = ham ? JSON.parse(ham) : [];
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
};
const kuyrukYaz = (k: string[]) => AsyncStorage.setItem(KUYRUK_ANAHTARI, JSON.stringify(k));

/** Tek gönderim: `true` = kuyruktan düş (2xx/3xx/4xx), `false` = kalsın (ağ · 5xx · 429 · adres yok). */
export const gonder = async (govde: string, kurulum: string): Promise<boolean> => {
  const taban = ortam.taban();
  if (!taban) return false; // OFFLINE derleme: gönderilmedi = kuyrukta kalır
  try {
    const yanit = await ortam.getir(`${taban.replace(/\/$/, '')}${YOL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', [KURULUM_BASLIGI]: kurulum },
      body: govde,
    });
    return yanit.status < 500 && yanit.status !== 429;
  } catch {
    return false;
  }
};

let bosaltiliyor: Promise<void> | null = null;
/** Kuyruğu sırayla boşaltır; ilk başarısızlıkta durur (sonraki olay yeniden dener). */
export const bosalt = (): Promise<void> => {
  bosaltiliyor ??= (async () => {
    const kurulum = await kurulumKimligi();
    for (;;) {
      const kuyruk = await kuyrukOku();
      if (!kuyruk.length) return;
      if (!(await gonder(kuyruk[0], kurulum))) return;
      const simdi = await kuyrukOku();
      const i = simdi.indexOf(kuyruk[0]);
      if (i >= 0) simdi.splice(i, 1);
      await kuyrukYaz(simdi);
    }
  })().finally(() => {
    bosaltiliyor = null;
  });
  return bosaltiliyor;
};

/**
 * Tek giriş noktası (iOS `emit(_:props:dedupe:)`). `dedupe` verilirse aynı anahtar
 * bu süreç ömründe bir kez gider. Ölçümün kendi hatası hiçbir yere akmaz.
 */
export const huni = async (olay: HuniOlayi, ozellik: Ozellik = {}, dedupe?: string): Promise<void> => {
  if (dedupe) {
    if (gorulen.has(dedupe)) return;
    gorulen.add(dedupe);
  }
  try {
    const govde = JSON.stringify(await zarfKur(olay, ozellik));
    const kuyruk = await kuyrukOku();
    kuyruk.push(govde);
    await kuyrukYaz(kuyruk.slice(-KUYRUK_TAVANI));
    await bosalt();
  } catch {
    // özyineleme yasağı: ölçümün hatası raporlanmaz
  }
};
