/**
 * TRUE MIND (TME) kartının saf hesabı — iOS fac13623 `Model/TrueMind.swift` (`enum TrueMind`)
 * + `TrueMindViewModel.showsFloorMoment` + `TrueMindCard.attackButonu` rotası (Blok 147).
 *
 * Veri yalnız `GET /tme/home` (`useTmeEvi`); kart ödülle değil SORUYLA biter (iOS §8/F12).
 * Sayı kapıları iOS'la aynı: kalan ve borç `> 0` değilse SAYI basılmaz (0 glifi doğmaz,
 * borç satırı hiç çizilmez); duruş/kanıt sayıları `floor1` geçidinden (taban 1).
 */
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRol } from '../../ekran/tema';
import { DayClock } from '../ilerleme/kurallar';
import { t } from '../ilerleme/dil';
import type { TmeEvi } from '../salon/tipler';

/** iOS `TrueMindViewModel.floorSeenKey` — cihaz kaydı, iOS adıyla. */
export const DUSUS_ANAHTARI = 'tme.floorSeen';

/** iOS `SKRayKoku.trueMindCipasi` — çekmecenin TRUE MIND çipi Activity'de buraya kayar. */
export const TRUE_MIND_CIPASI = 'trueMind';

/**
 * [K] Kanonik kart sözleri — iOS `TrueMindCard` bunları `Text(verbatim:)` ile basar (iki dilde
 * aynı, çevrilmez); RN aynı sözü aynı kaynaktan tek yerde tutar.
 */
export const TME_SOZ = {
  baslik: 'TRUE MIND',
  borc: 'DEBT',
  durus: 'THE STANDING',
  irade: 'WILL',
} as const;

/** iOS `"PROOF \(floor1(lifetime)) · PEAK \(floor1(peak))"` — kanıt sayıları taban 1 geçidinden. */
export const kanitSatiri = (lifetime: number, peak: number): string => `PROOF ${floor1(lifetime)} · PEAK ${floor1(peak)}`;

/** Kartın çizdiği alanların tamamı geldi mi (iOS `TmeHome` Decodable eksik alanda `nil`). */
export type TamTme = TmeEvi & {
  state: { streakDays: number; willDays: number; sessionTarget: number; mindScore: number };
  today: { remaining: number; sittingsReached: number };
  league: { name: string; slipping: boolean };
  debt: { amount: number; tier: string };
  stand: { run: number; lifetime: number; peak: number; capToday: number; chainOpen: boolean };
  askLine: string;
};

const sayi = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

export const tamMi = (ev: TmeEvi | null | undefined): ev is TamTme =>
  !!ev &&
  ev.available === true &&
  !!ev.state &&
  sayi(ev.state.streakDays) &&
  sayi(ev.state.willDays) &&
  sayi(ev.state.sessionTarget) &&
  sayi(ev.state.mindScore) &&
  !!ev.today &&
  sayi(ev.today.remaining) &&
  sayi(ev.today.sittingsReached) &&
  !!ev.league &&
  typeof ev.league.name === 'string' &&
  !!ev.debt &&
  sayi(ev.debt.amount) &&
  !!ev.stand &&
  sayi(ev.stand.run) &&
  sayi(ev.stand.lifetime) &&
  sayi(ev.stand.peak) &&
  sayi(ev.stand.capToday) &&
  typeof ev.askLine === 'string';

/** iOS `TrueMind.floor1` — duruş sayısının TEK geçidi: taban 1 ("The base is 1."). */
export const floor1 = (n: number): string => String(Math.max(1, Math.trunc(n)));

/** iOS `TrueMind.showsCount` — 0'da sayı (ve borçta satırın kendisi) çizilmez. */
export const sayiGosterilir = (n: number): boolean => n > 0;

/** iOS `TrueMind.sittingPips` — `● ● ○`; hedef 0 → boş. */
export const oturusPipleri = (ulasilan: number, hedef: number): string => {
  if (hedef <= 0) return '';
  const dolu = Math.min(Math.max(0, ulasilan), hedef);
  return [...Array(dolu).fill('●'), ...Array(hedef - dolu).fill('○')].join(' ');
};

/** iOS `TrueMind.debtAccent` → RN renk rolü (THRESHOLD brandRed · PRESSED brandAmber · cyan). */
export const borcRolu = (tier: string): Extract<SkRol, 'zarar' | 'amber' | 'vurgu'> =>
  tier === 'THRESHOLD' ? 'zarar' : tier === 'PRESSED' ? 'amber' : 'vurgu';

/**
 * iOS `TrueMind.voiceLine` — dört satırın TEK cümlesi: lig (+kayıyor) · mind score ·
 * kalan/gün açık · borç · kapanış saati; ". " ile, sonda ".". `kapanis` varsayılanı
 * iOS `DayClock.localResetClock()`un RN eşi.
 */
export const sesCumlesi = (ev: TamTme, kapanis: string = DayClock.localResetClock()): string => {
  let lig = t('tme.voice.league', ev.league.name);
  if (ev.league.slipping) lig += ', ' + t('tme.voice.slipping');
  const puan = t('tme.voice.score', ev.state.mindScore);
  const kalan = sayiGosterilir(ev.today.remaining) ? t('tme.voice.toGo', ev.today.remaining) : t('tme.voice.dayOpen');
  const borc = sayiGosterilir(ev.debt.amount) ? t('tme.voice.debt', ev.debt.amount) : t('tme.voice.noDebt');
  const kapanir = t('tme.voice.closes', kapanis);
  return [lig, puan, kalan, borc, kapanir].join('. ') + '.';
};

/**
 * iOS `TrueMindViewModel.showsFloorMoment` — düşüşten sonra 1'in ilk görüldüğü an, bir kez.
 * `goruldu` cihaz kaydı henüz okunmadıysa (`undefined`) gösterilmez (bir kez kuralı tahminle
 * çiğnenmez).
 */
export const dususAniGosterilir = (ev: TmeEvi, goruldu: boolean | undefined): boolean =>
  ev.available === true &&
  goruldu === false &&
  sayi(ev.state?.mindScore) &&
  (ev.state?.mindScore ?? 2) <= 1 &&
  (ev.state?.streakDays ?? 2) <= 1;

/**
 * iOS `attackButonu` rotası (sunucudan): "lfa" → iOS `.streak` sekmesi (`LFAPlayView`, aynı
 * görünüm `SKYol.lfaPlay`; RN'de streak sekmesi yok) · "terminal" → `navigateToTerminal(.item)`
 * (`SKYol.itemTerminal`). Bilinmeyen değerde HİÇBİR ŞEY (uydurulmuş varış yok).
 */
export const ATTACK_YOLU: Readonly<Record<string, SkYol>> = {
  lfa: 'lfaPlay',
  terminal: 'itemTerminal',
};

export const attackYolu = (rota: string | null | undefined): SkYol | null =>
  (rota && Object.prototype.hasOwnProperty.call(ATTACK_YOLU, rota) ? ATTACK_YOLU[rota] : null) ?? null;
