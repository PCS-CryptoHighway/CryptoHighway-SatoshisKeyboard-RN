/**
 * DAILY RETURN otomatik açılışının ANLIK kapıları (Blok 115; iOS ebcd7751
 * `DailyReturnSceneHost.tryAutoPresent` + `CelebrationExclusion.quietForAutoPresent`).
 *
 * Kapılar deneme ANINDA imperatif okunur (iOS: gözlem yok — LFA tap frekansında
 * yeniden çizim üretmesin). iOS'un on yedi bayrağından RN'de karşılığı OLANLAR:
 *   · tören (`achievementActive` · `purchaseAscensionActive`) → küresel tören kuyruğu
 *   · `sideMenuActive` → SK çekmecesi
 *   · `firstLaunchDisclaimerBlocking` → yasal uyarı katmanı açık
 *   · LFA'da ASLA (oyun bölünmez) → oynanan LFA rotası
 *   · `trialCeremonyActive` (Blok 279) → deneme sineması açık (`deneme/torenBayragi.ts`)
 *   · `dropPopupActive` (Blok 569) → LFA eşya düşüşü kartı (`lfa/oyun/kaplama/dropBayragi.ts`)
 * Ölçüldü, RN'de YOK (kapı boş geçer, uydurma bayrak yazılmaz): Omegatsu modalı,
 * coachmark spotlight, Welcome Carousel, FounderPeak, SetCompletion, IdentityReveal,
 * doctrine investiture, wallet milestone, pack reveal, Dojo kartları,
 * streak guard, para yüzeyi.
 */
import { useTorenKuyrugu } from '../ilerleme/durum';
import { useSkDurum } from '../../kabuk/durum';
import { useYasal } from '../../uyanis/yasal/yasal';
import { denemeToreniBayragi } from '../../deneme/torenBayragi';
import { dropPopupBayragi } from '../../lfa/oyun/kaplama/dropBayragi';

/** LFA OYUN rotaları (Classic sekmesi `LFA` + iki oyun ekranı; SK'de itilen `LFA`). */
export const LFA_ROTALARI: readonly string[] = ['LFA', 'LFAMiniScreen', 'LFALaserScreen'];

export const lfaRotasinda = (rota: string | undefined): boolean => rota !== undefined && LFA_ROTALARI.includes(rota);

/** iOS `quietForAutoPresent` — RN'de var olan engelleyicilerin hiçbiri ekranda değil. */
export const otomatikSessiz = (): boolean =>
  useTorenKuyrugu.getState().kuyruk.length === 0 &&
  !useSkDurum.getState().cekmeceAcik &&
  !useYasal.getState().acik &&
  !denemeToreniBayragi.aktif() &&
  !dropPopupBayragi.aktif();
