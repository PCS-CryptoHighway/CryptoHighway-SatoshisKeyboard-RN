/**
 * LFA soket köprüsü — tek soket, tek bağlama (KARAR 73; RN-lfa-ws, 2026-10-08).
 *
 * `WebSocketProvider` içinde bir kez durur; `LFAStore`u sunucuya bağlar
 * (`lfaSoketKopru`). Ultimate ödemesinde cüzdan REST'ten yeniden okunur
 * (`['wallet', uid]` bayatlar; sayı payload'dan kopyalanmaz) ve kutlama
 * yalnız sunucunun `p1xEarned`iyle, sanal $ gösterimiyle çizilir (KARAR 52 g).
 * Omegatsu sonucu ve red sebebi aynı `notice` kanalından gider; eşik/ölçü
 * sayıları sunucudan gelmez, istemci uydurmaz.
 */
import { useEffect } from 'react';
import i18next from 'i18next';
import { useWebSocket } from '../../providers/WebSocketProvider/WebSocketProvider';
import { queryClient } from '../../providers/QueryProvider';
import { useAuthStore } from '../../store/authStore';
import { SheetAPI } from '../../store/sheetStore';
import { lfaSoketKopru, type LFAOmegatsuResult } from '../../store/LFA/lfaSoket';
import { p1xMetni, seciliParaDili } from '../../sk/para/sanalDolar';
import { createUILogger } from '../../utils/logger';
import { streakZinciri } from './streakHatirlatici';

const logger = createUILogger('LFA:WS');

/** Server `lfa.service.ts` ONEGETSU_P1X_COST (iOS `LFAStore.onegetsuP1xBedeli` ikizi). */
export const ONEGETSU_P1X_BEDELI = 1_000_000;

const bildir = (title: string, message: string) =>
  SheetAPI.open('notice', { title, message, autoDismissMs: 4000 }, { allowBackdropClose: true });

export const ultimateKutlamasi = (p1xEarned: string): void => {
  bildir(
    i18next.t('lfa.ultimate.earnedTitle'),
    i18next.t('lfa.ultimate.earnedBody', { amount: p1xMetni(p1xEarned, seciliParaDili()) }),
  );
};

export const redBildirimi = (reason: string): void => {
  const message =
    reason === 'INSUFFICIENT_P1X_FOR_ONEGETSU'
      ? i18next.t('lfa.rejected.insufficientOnegetsu', {
          cost: p1xMetni(ONEGETSU_P1X_BEDELI, seciliParaDili()),
        })
      : reason;
  bildir(i18next.t('lfa.rejected.title'), message);
};

export const omegatsuBildirimi = (sonuc: LFAOmegatsuResult): void => {
  const parcalar = [
    i18next.t('lfa.omegatsu.score', { score: sonuc.displayScore, aps: sonuc.peakAPS }),
    sonuc.drop ? i18next.t('lfa.omegatsu.drop', { item: sonuc.drop.itemName, tier: sonuc.drop.tierDisplay }) : null,
    sonuc.ranked ? null : i18next.t('lfa.omegatsu.notRanked'),
  ].filter((p): p is string => typeof p === 'string');
  bildir(i18next.t('lfa.omegatsu.resultTitle'), parcalar.join('\n'));
};

const LfaSoketKoprusu = () => {
  const { sendMessage, subscribeMessages, baglantiDinle } = useWebSocket();
  useEffect(
    () =>
      lfaSoketKopru(
        { sendMessage, subscribeMessages, baglantiDinle },
        {
          cuzdaniBayatlat: () => {
            const uid = useAuthStore.getState().user?.uid;
            if (uid) queryClient.invalidateQueries({ queryKey: ['wallet', uid] });
            logger.info('lfa.ultimate.paid');
          },
          kutla: ultimateKutlamasi,
          reddet: reason => {
            logger.warn('lfa.action_rejected', { reason });
            redBildirimi(reason);
          },
          omegatsuBitti: sonuc => {
            omegatsuBildirimi(sonuc);
            // iOS §29.4 — zinciri ilerleten sonuç 22 sa streak hatırlatıcısını yeniden kurar (Blok 123).
            streakZinciri(sonuc.currentStreak);
          },
        },
      ),
    [sendMessage, subscribeMessages, baglantiDinle],
  );
  return null;
};

export default LfaSoketKoprusu;
