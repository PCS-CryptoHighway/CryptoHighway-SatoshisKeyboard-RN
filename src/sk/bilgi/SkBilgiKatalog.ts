/**
 * ⓘ kataloğu — kabuk aynası (A-10; iOS `SKBilgiKatalog`, DAR kapsam).
 *
 * Sayfalar JSON'dur ve uygulamanın KAYNAĞINDA durur (`icerik/`, `icerik-tr/`);
 * ağ yoktur: internetsiz telefonda "bu nedir?" kaybolamaz (Reader K1=A).
 * Dosya adları MANİFESTTEN (`AYNA.json`) okunur; klasörde ne bulursa okumaz.
 * Kopya `tools/sk-kabuk/bilgi-ayna.mjs` ile üretilir, nöbet eşliği ölçer.
 *
 * Bugün 134 sayfa: `craft.*` (Server evi) + `kabuk.*` (yerli pil ⓘ'leri) + boş
 * köklerin 14 Server grubu (`arcade` … `packs`; sk-kabuk2, `yol.ts` › `bilgi`) +
 * uyanışın `landing.*` · `strike.*` · `wallet.*` · `bar.*`i (A-8, Server evi;
 * `arcade.*` iki tarafın ortak grubu, bir kez).
 * 195 sayfalık tam katalog `@ch/sk-core` ile (A-6); o gün bu okuyucu paketten
 * okur, arayüz (`sayfa(kimlik)`) değişmez.
 *
 * ⚠ SUSMAZ: sayfa yoksa `undefined` döner ve ⓘ ÇİZİLMEZ. `urun`/`kararRef`
 *   gibi inşaatçı alanları tipte YOK — okunmayan alan ekrana düşemez.
 */
import { skDil } from '../kabuk/dil';
import ayna from './AYNA.json';
import craftEn from './icerik/craft.icerik.json';
import kabukEn from './icerik/kabuk.icerik.json';
import craftTr from './icerik-tr/craft.icerik.tr.json';
import kabukTr from './icerik-tr/kabuk.icerik.tr.json';
// Boş kök grupları (sk-kabuk2): M2/M3/M4 yollarının ⓘ'si, ev Server.
import arcadeEn from './icerik/arcade.icerik.json';
import arcadeTr from './icerik-tr/arcade.icerik.tr.json';
import eventsEn from './icerik/events.icerik.json';
import eventsTr from './icerik-tr/events.icerik.tr.json';
import manipEn from './icerik/manip.icerik.json';
import manipTr from './icerik-tr/manip.icerik.tr.json';
import launchEn from './icerik/launch.icerik.json';
import launchTr from './icerik-tr/launch.icerik.tr.json';
import councilEn from './icerik/council.icerik.json';
import councilTr from './icerik-tr/council.icerik.tr.json';
import voteEn from './icerik/vote.icerik.json';
import voteTr from './icerik-tr/vote.icerik.tr.json';
import hallEn from './icerik/hall.icerik.json';
import hallTr from './icerik-tr/hall.icerik.tr.json';
import transparencyEn from './icerik/transparency.icerik.json';
import transparencyTr from './icerik-tr/transparency.icerik.tr.json';
import inviteEn from './icerik/invite.icerik.json';
import inviteTr from './icerik-tr/invite.icerik.tr.json';
import legendEn from './icerik/legend.icerik.json';
import legendTr from './icerik-tr/legend.icerik.tr.json';
import lfaEn from './icerik/lfa.icerik.json';
import lfaTr from './icerik-tr/lfa.icerik.tr.json';
import arenaEn from './icerik/arena.icerik.json';
import arenaTr from './icerik-tr/arena.icerik.tr.json';
import mfEn from './icerik/mf.icerik.json';
import mfTr from './icerik-tr/mf.icerik.tr.json';
import packsEn from './icerik/packs.icerik.json';
import packsTr from './icerik-tr/packs.icerik.tr.json';
// RN-7 (iOS I4-K2 iskeletleri): SK INVENTORY · BOARDS · ALERTS kökleri.
import inventoryEn from './icerik/inventory.icerik.json';
import inventoryTr from './icerik-tr/inventory.icerik.tr.json';
import boardsEn from './icerik/boards.icerik.json';
import boardsTr from './icerik-tr/boards.icerik.tr.json';
import notifyEn from './icerik/notify.icerik.json';
import notifyTr from './icerik-tr/notify.icerik.tr.json';
// packs · wallet TR: RN-7'de Server `index.json` bekleyendi (TR'de EN açılıyordu); Server 935f55a2 TR onayı 4 ile aynaya girdi (RN-8).
// A-8 uyanış ⓘ'leri (ev Server).
import landingEn from './icerik/landing.icerik.json';
import landingTr from './icerik-tr/landing.icerik.tr.json';
import strikeEn from './icerik/strike.icerik.json';
import strikeTr from './icerik-tr/strike.icerik.tr.json';
import walletEn from './icerik/wallet.icerik.json';
import walletTr from './icerik-tr/wallet.icerik.tr.json';
import barEn from './icerik/bar.icerik.json';
import barTr from './icerik-tr/bar.icerik.tr.json';
// sk-rn-sk-streak (iOS 9a1a34fe): SK Streak sayfasının ⓘ'leri (streak.page · streak.gold · streak.milestones · trial.path).
import streakEn from './icerik/streak.icerik.json';
import streakTr from './icerik-tr/streak.icerik.tr.json';
import trialEn from './icerik/trial.icerik.json';
import trialTr from './icerik-tr/trial.icerik.tr.json';
// sk-rn-streak-2 (iOS 67889f23): THE FIRST WEEK ⓘ (week.page).
import weekEn from './icerik/week.icerik.json';
import weekTr from './icerik-tr/week.icerik.tr.json';
// Blok 158 (iOS 72a330b9): Activity'nin `ch.activity.*` ⓘ'leri (TRUE MIND · Market · LFA).
import chEn from './icerik/ch.icerik.json';
import chTr from './icerik-tr/ch.icerik.tr.json';
// RN X85 (Server X77 4498dfc4): Train ekranlarının `train.*` ⓘ'leri, `train.ders.p01..p18` dahil.
import trainEn from './icerik/train.icerik.json';
import trainTr from './icerik-tr/train.icerik.tr.json';

export type SkBilgiSayfa = {
  baslik: string;
  nedir: string;
  nasil?: string[];
  /** "IN THIS GAME" — kataloğun alan adı tarihsel (`prototip`). */
  prototip?: string;
  dengeler?: string[];
};

type Dosya = { sayfalar: Record<string, SkBilgiSayfa> };

/** Manifestteki her dosyanın burada bir `import`u olmak ZORUNDA (test sayar). */
const DOSYALAR: Record<string, Dosya> = {
  'icerik/craft.icerik.json': craftEn as unknown as Dosya,
  'icerik/kabuk.icerik.json': kabukEn as unknown as Dosya,
  'icerik-tr/craft.icerik.tr.json': craftTr as unknown as Dosya,
  'icerik-tr/kabuk.icerik.tr.json': kabukTr as unknown as Dosya,
  'icerik/arcade.icerik.json': arcadeEn as unknown as Dosya,
  'icerik/ch.icerik.json': chEn as unknown as Dosya,
  'icerik-tr/ch.icerik.tr.json': chTr as unknown as Dosya,
  'icerik/train.icerik.json': trainEn as unknown as Dosya,
  'icerik-tr/train.icerik.tr.json': trainTr as unknown as Dosya,
  'icerik-tr/arcade.icerik.tr.json': arcadeTr as unknown as Dosya,
  'icerik/events.icerik.json': eventsEn as unknown as Dosya,
  'icerik-tr/events.icerik.tr.json': eventsTr as unknown as Dosya,
  'icerik/manip.icerik.json': manipEn as unknown as Dosya,
  'icerik-tr/manip.icerik.tr.json': manipTr as unknown as Dosya,
  'icerik/launch.icerik.json': launchEn as unknown as Dosya,
  'icerik-tr/launch.icerik.tr.json': launchTr as unknown as Dosya,
  'icerik/council.icerik.json': councilEn as unknown as Dosya,
  'icerik-tr/council.icerik.tr.json': councilTr as unknown as Dosya,
  'icerik/vote.icerik.json': voteEn as unknown as Dosya,
  'icerik-tr/vote.icerik.tr.json': voteTr as unknown as Dosya,
  'icerik/hall.icerik.json': hallEn as unknown as Dosya,
  'icerik-tr/hall.icerik.tr.json': hallTr as unknown as Dosya,
  'icerik/transparency.icerik.json': transparencyEn as unknown as Dosya,
  'icerik-tr/transparency.icerik.tr.json': transparencyTr as unknown as Dosya,
  'icerik/invite.icerik.json': inviteEn as unknown as Dosya,
  'icerik-tr/invite.icerik.tr.json': inviteTr as unknown as Dosya,
  'icerik/legend.icerik.json': legendEn as unknown as Dosya,
  'icerik-tr/legend.icerik.tr.json': legendTr as unknown as Dosya,
  'icerik/lfa.icerik.json': lfaEn as unknown as Dosya,
  'icerik-tr/lfa.icerik.tr.json': lfaTr as unknown as Dosya,
  'icerik/arena.icerik.json': arenaEn as unknown as Dosya,
  'icerik-tr/arena.icerik.tr.json': arenaTr as unknown as Dosya,
  'icerik/mf.icerik.json': mfEn as unknown as Dosya,
  'icerik-tr/mf.icerik.tr.json': mfTr as unknown as Dosya,
  'icerik/packs.icerik.json': packsEn as unknown as Dosya,
  'icerik-tr/packs.icerik.tr.json': packsTr as unknown as Dosya,
  'icerik/inventory.icerik.json': inventoryEn as unknown as Dosya,
  'icerik-tr/inventory.icerik.tr.json': inventoryTr as unknown as Dosya,
  'icerik/boards.icerik.json': boardsEn as unknown as Dosya,
  'icerik-tr/boards.icerik.tr.json': boardsTr as unknown as Dosya,
  'icerik/notify.icerik.json': notifyEn as unknown as Dosya,
  'icerik-tr/notify.icerik.tr.json': notifyTr as unknown as Dosya,
  'icerik/landing.icerik.json': landingEn as unknown as Dosya,
  'icerik-tr/landing.icerik.tr.json': landingTr as unknown as Dosya,
  'icerik/strike.icerik.json': strikeEn as unknown as Dosya,
  'icerik-tr/strike.icerik.tr.json': strikeTr as unknown as Dosya,
  'icerik/wallet.icerik.json': walletEn as unknown as Dosya,
  'icerik-tr/wallet.icerik.tr.json': walletTr as unknown as Dosya,
  'icerik/bar.icerik.json': barEn as unknown as Dosya,
  'icerik-tr/bar.icerik.tr.json': barTr as unknown as Dosya,
  'icerik/streak.icerik.json': streakEn as unknown as Dosya,
  'icerik-tr/streak.icerik.tr.json': streakTr as unknown as Dosya,
  'icerik/trial.icerik.json': trialEn as unknown as Dosya,
  'icerik-tr/trial.icerik.tr.json': trialTr as unknown as Dosya,
  'icerik/week.icerik.json': weekEn as unknown as Dosya,
  'icerik-tr/week.icerik.tr.json': weekTr as unknown as Dosya,
};

const birlestir = (onek: string): Record<string, SkBilgiSayfa> => {
  const toplam: Record<string, SkBilgiSayfa> = {};
  for (const ad of Object.keys((ayna as { dosyalar: Record<string, unknown> }).dosyalar)) {
    if (!ad.startsWith(onek)) continue;
    const d = DOSYALAR[ad];
    if (!d) continue; // manifestte var, burada yok → test kırmızı; sessiz uydurma yok
    Object.assign(toplam, d.sayfalar);
  }
  return toplam;
};

const EN = birlestir('icerik/');
const TR = birlestir('icerik-tr/');

export const SkBilgiKatalog = {
  /** Sayfayı UYGULAMA dilinde verir: TR varsa TR, yoksa EN, yoksa `undefined`. */
  sayfa: (kimlik: string): SkBilgiSayfa | undefined =>
    (skDil() === 'tr' ? TR[kimlik] : undefined) ?? EN[kimlik],
  kimlikler: (): string[] => Object.keys(EN),
  sayfaSayisi: (): number => Object.keys(EN).length,
  /** Manifestin beklediği sayfa sayısı — "13 sayfa var" bir iddia değil ölçüm. */
  beklenenSayfa: (): number => (ayna as { sayfa: number }).sayfa,
  manifestDosyalari: (): string[] => Object.keys((ayna as { dosyalar: Record<string, unknown> }).dosyalar),
  yukluDosyalar: (): string[] => Object.keys(DOSYALAR),
};

/** iOS `SKBilgiGorunurlugu` — h.44 KARAR: ⓘ görünür kalır; sayfası yoksa çizilmez. */
export const bilgiCizilirMi = (kimlik: string): boolean => SkBilgiKatalog.sayfa(kimlik) !== undefined;
