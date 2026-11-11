/**
 * LFA WS SÖZLEŞMESİ + KÖPRÜ — Server `lfa.socket.ts` / `lfa.types.ts` aynası
 * (KARAR 73 · DENETİM-LFA §5; RN-lfa-ws, 2026-10-08).
 *
 * LFA ödülü yalnız sunucuda hesaplanır ve yazılır. İstemci `lfa:action`
 * yollar, sunucu combo'yu Redis'te yakar, Ultimate'te P1X'i cüzdana yazar ve
 * `lfa:state_update.p1xEarned` ile bildirir. Bu dosya o sözleşmenin tek RN
 * kopyasıdır; `tools/nobet/lfa_ws.py` üç listeyi her koşuda Server kaynağıyla
 * karşılaştırır. İkinci soket açılmaz: köprü `WebSocketProvider`ın
 * `sendMessage`/`subscribeMessages`ini kullanır (iOS `RealTimeCenter` ikizi).
 */
import type { WSMessageIn, WSMessageOut } from '../../providers/WebSocketProvider/types';
import { useLFAStore } from './LFAStore';
import { LfaKutusu } from './lfaKutusu';

/** Sunucunun bu soketten yolladığı LFA tipleri (`lfa.socket.ts` + `wssOnline.ts`). */
export const LFA_GELEN_TIPLER = ['lfa:state_update', 'lfa:action_rejected', 'lfa:omegatsu_result'] as const;
/** Server `LFActionEnum` (`lfa.types.ts`). */
export const LFA_EYLEMLERI = ['Normal', 'Dash', 'Onegetsu', 'Ultimate', 'Omegatsu', 'Passive'] as const;
export type LFAEylem = (typeof LFA_EYLEMLERI)[number];
/** Server `LFActionPayloadSchema` alanları: `timestamp` ms, ±30 sn penceresi. */
export const LFA_GONDERI_ALANLARI = ['action', 'timestamp'] as const;
export { LFA_SABITLERI } from './lfaSabitleri';

/** Server `LFAPendingStateResponse` (`lfa.service.ts`). Sayılar BigNumber dizesi. */
export interface LFAStateUpdate {
  rawCombo: string;
  displayCombo: string;
  rawScore: string;
  displayScore: string;
  isOmegatsuActive: boolean;
  isOmegatsuTriggered: boolean;
  /** Ultimate ödülü, P1X (100 P1X = $1); "0" = ödeme yok. */
  p1xEarned?: string;
  fireStacks?: number;
}

export interface LFADropInfo {
  itemName: string;
  itemCode: string;
  imageUrl: string | null;
  level: number;
  tierDisplay: string;
}

/** Server `lfa.socket.ts` `omegatsuPayload`. */
export interface LFAOmegatsuResult {
  score: string;
  displayScore: string;
  peakAPS: string;
  dropTier: string;
  drop: LFADropInfo | null;
  currentStreak?: number;
  currentChainCount?: number;
  dailyP1xReward: string;
  isFirstChainOfDay: boolean;
  /** Koşu sıralamaya girdi mi (anti-cheat bayrağı → false). */
  ranked: boolean;
  rankedReason?: string;
}

export interface LFAActionRejection {
  reason: string;
}

/** Tek mesaj kurucusu kutuda (vuruş anında damgalanır); burada aynı ad yeniden verilir. */
export { lfaGonderisi } from './lfaKutusu';

export type LfaSoketBaglantisi = {
  /** `true` = yazıldı; `false` = soket kapalı → vuruş kutuya döner. */
  sendMessage: (msg: WSMessageOut) => boolean;
  subscribeMessages: (fn: (msg: WSMessageIn) => void) => () => void;
  /** Bağlantı açıldı/kapandı (gerçek soket durumu). */
  baglantiDinle: (fn: (acik: boolean) => void) => () => void;
};

/**
 * Tek vuruş kutusu (X114-D4-5) — köprü kurulunca doğar. Oyun ekranı düşen vuruşu buradan dinler
 * (iOS `RealTimeCenter.lfaOutboxDrops`); köprü yoksa dinleyecek bir şey yoktur.
 */
let aktifKutu: LfaKutusu | null = null;
const dusenDinleyicileri = new Set<(n: number) => void>();
export const lfaDusenVurusDinle = (f: (n: number) => void): (() => void) => {
  dusenDinleyicileri.add(f);
  return () => {
    dusenDinleyicileri.delete(f);
  };
};
/** Test ve ölçüm için. */
export const lfaKutusu = (): LfaKutusu | null => aktifKutu;

export type LfaSoketTepkileri = {
  /** `p1xEarned ≠ "0"`: cüzdan REST'ten yeniden okunur, sayı payload'dan kopyalanmaz. */
  cuzdaniBayatlat: () => void;
  /** Kutlama yalnız sunucunun sayısıyla (sanal $ gösterimi KARAR 52 g). */
  kutla: (p1xEarned: string) => void;
  reddet: (reason: string) => void;
  omegatsuBitti: (sonuc: LFAOmegatsuResult) => void;
};

const dizeMi = (v: unknown): v is string => typeof v === 'string';

/**
 * Store'u tek sokete bağlar; çözücü döner. Gönderici store'a enjekte edilir
 * (`bagla`), gelen üç tip store'a yazılır: sunucu durumu yereli ezer.
 */
export const lfaSoketKopru = (ws: LfaSoketBaglantisi, tepki: LfaSoketTepkileri): (() => void) => {
  const store = useLFAStore.getState();
  let bagli = false;
  const kutu = new LfaKutusu({
    simdi: () => Date.now(),
    zamanla: (is, ms) => setTimeout(is, ms),
    iptal: t => clearTimeout(t as ReturnType<typeof setTimeout>),
    gonder: msg => ws.sendMessage(msg),
    bagliMi: () => bagli,
  });
  aktifKutu = kutu;
  const dusenBirak = kutu.dusenDinle(n => dusenDinleyicileri.forEach(f => f(n)));
  const baglantiBirak = ws.baglantiDinle(acik => {
    bagli = acik;
    if (acik) kutu.baglandi();
  });
  store.bagla(action => kutu.vurus(action));
  const birak = ws.subscribeMessages(mesaj => {
    switch (mesaj.type) {
      case 'lfa:state_update': {
        const durum = mesaj.payload as LFAStateUpdate | undefined;
        if (!durum || !dizeMi(durum.rawCombo)) return;
        useLFAStore.getState().applyStateUpdate(durum);
        if (dizeMi(durum.p1xEarned) && durum.p1xEarned !== '0') {
          tepki.cuzdaniBayatlat();
          tepki.kutla(durum.p1xEarned);
        }
        return;
      }
      case 'lfa:action_rejected': {
        const red = mesaj.payload as LFAActionRejection | undefined;
        const reason = dizeMi(red?.reason) ? red!.reason : 'UNKNOWN';
        useLFAStore.getState().applyRejection({ reason });
        tepki.reddet(reason);
        return;
      }
      case 'lfa:omegatsu_result': {
        const sonuc = mesaj.payload as LFAOmegatsuResult | undefined;
        if (!sonuc || !dizeMi(sonuc.score)) return;
        useLFAStore.getState().applyOmegatsuResult(sonuc);
        tepki.omegatsuBitti(sonuc);
        return;
      }
      default:
        return;
    }
  });
  return () => {
    birak();
    baglantiBirak();
    dusenBirak();
    kutu.kapat();
    if (aktifKutu === kutu) aktifKutu = null;
    useLFAStore.getState().bagla(null);
  };
};
