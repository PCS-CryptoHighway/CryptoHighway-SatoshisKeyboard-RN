/**
 * LFA STORE — iOS `LFAStore.swift` aynası (KARAR 73 · DENETİM-LFA §5; RN-lfa-ws, 2026-10-08).
 *
 * Combo, skor, Omegatsu bayrakları, fire stack'leri ve Ultimate ödülü SUNUCUDAN
 * gelir (`lfa:state_update`); bu depo onları aynalar. Yerel dokunuş iyimser
 * +1/+3/+10 yazar, sunucu durumu geldiğinde ezilir ("optimistic + stale-guard").
 * Para formülü yoktur: "earned" yalnız `lastP1xEarned` (sunucunun sayısı).
 *
 * CH 1.3 RN'nin istemci idle sayacı (100 sn), CPS/CPC hesabı ve `claim()`
 * ödül formülü burada yaşamaz — sunucunun hiç görmediği sayılardı. CPS/CPC
 * artık ÖLÇÜMDÜR: 10 sn pencerede sunucu combo'sunun değişimi / saniye ve /
 * dokunuş; hiçbir ödemeyi beslemez.
 */
import { create } from 'zustand';
import type { LFAActionRejection, LFAEylem, LFAOmegatsuResult, LFAStateUpdate } from './lfaSoket';
import { LFA_SABITLERI } from './lfaSabitleri';

export type EquippedItemMap = Record<string, number>;
export type LFAComboPhase = 'idle' | 'firstTap' | 'again';
export type LFAGonderici = (action: LFAEylem) => void;

/** Sunucudan daha DÜŞÜK (ama > 0) combo son dokunuştan bu kadar kısa sürede geldiyse gecikmiş karedir → atlanır (iOS 2,0 sn). */
export const BAYAT_KORUMA_MS = 2000;
/** Zincir pencereleri (Server `DECAY_WINDOW_MS`). */
export const PENCERE_MS = LFA_SABITLERI.DECAY_WINDOW_MS;
/** Omegatsu overlay'i sunucu yanıtı gelmezse bile kapanır (iOS 4 sn). */
export const OVERLAY_YEDEK_MS = 4000;
/** CPS/CPC ölçüm penceresi (CH 1.3 ekran sözleşmesi: "↻ 10s"). */
export const OLCUM_PENCERESI_MS = 10_000;

interface LFAState {
  // --- SUNUCU DURUMU (lfa:state_update) ---
  rawCombo: string;
  rawScore: string;
  displayScore: string;
  isOmegatsuActive: boolean;
  isOmegatsuTriggered: boolean;
  /** Son Ultimate ödülü, P1X dizesi; "0" = henüz ödeme yok. */
  lastP1xEarned: string;
  /** Ultimate ödemelerinin sayısı — kutlama/ghost tetiği (değer değil, kenar). */
  ultimateSayisi: number;
  fireStacks: number;
  omegatsuResult: LFAOmegatsuResult | null;
  /** Bu oturumda görülen en yüksek Omegatsu skoru (sunucu sayısı). */
  bestScore: string;
  lastRejection: LFAActionRejection | null;

  // --- ZİNCİR PENCERELERİ (1,9 sn) ---
  canUltimate: boolean;
  canOmegatsu: boolean;
  isOverlayVisible: boolean;

  // --- GÖRSEL (yalnız istemci) ---
  slashTrigger: number;
  /** Bu oturumda sunucuya giden dokunuş sayısı (ölçüm). */
  clickCount: number;
  /** Ölçüm: son pencerede sunucu combo artışı / sn ve / dokunuş. Para değil. */
  cps: number;
  cpc: number;
  lastWindowTime: number;
  equippedItems: EquippedItemMap;

  // --- EYLEMLER ---
  bagla: (gonder: LFAGonderici | null) => void;
  sendNormal: () => void;
  sendDash: () => void;
  sendUltimate: () => void;
  sendOnegetsu: () => void;
  sendOmegatsu: () => void;
  recordOmegatsuTap: (onegetsu?: boolean) => void;
  recordOmegatsuSwipe: () => void;
  applyStateUpdate: (state: LFAStateUpdate) => void;
  applyOmegatsuResult: (sonuc: LFAOmegatsuResult) => void;
  applyRejection: (red: LFAActionRejection) => void;
  clearOmegatsuResult: () => void;
  setEquippedItems: (items: EquippedItemMap) => void;
  resetGame: () => void;
}

/** `rawCombo` (BigNumber dizesi) → yerel tam sayı; taşarsa güvenli üst sınır. */
export const yerelCombo = (raw: string): number => {
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, Number.MAX_SAFE_INTEGER);
};

export const comboFazi = (combo: number): LFAComboPhase =>
  combo === 0 ? 'idle' : combo === 1 ? 'firstTap' : 'again';

/** iOS `formatCombo`: gösterim AŞAĞI yuvarlanır — oyuncuya sahip olmadığı sayı gösterilmez. */
export const comboMetni = (value: number): string => {
  const kes = (unit: number, ek: string) =>
    `${Math.floor(value / unit)}.${Math.floor(((value % unit) * 10) / unit)}${ek}`;
  if (value >= 1_000_000_000) return kes(1_000_000_000, 'B');
  if (value >= 1_000_000) return kes(1_000_000, 'M');
  if (value >= 1_000) return kes(1_000, 'K');
  return `${value}`;
};

// Zamanlayıcı tutamakları ve iyimserlik sayaçları depo dışında: her dokunuşta
// yeniden çizim tetiklemezler (iOS "private, non-published").
let gonderici: LFAGonderici | null = null;
let lastLocalComboTime = 0;
let forceAcceptNextServer = false;
let ultimateTimer: ReturnType<typeof setTimeout> | null = null;
let omegatsuTimer: ReturnType<typeof setTimeout> | null = null;
let overlayTimer: ReturnType<typeof setTimeout> | null = null;
let pencereCombo = 0;
let pencereDokunus = 0;

const iptal = (t: ReturnType<typeof setTimeout> | null) => {
  if (t) clearTimeout(t);
};

export const useLFAStore = create<LFAState>()((set, get) => {
  const sendRaw = (action: LFAEylem) => {
    // Her kullanıcı eylemi koruma penceresini tazeler — stale-guard buradan ölçer.
    lastLocalComboTime = Date.now();
    pencereDokunus += 1;
    gonderici?.(action);
    set(s => ({ slashTrigger: s.slashTrigger + 1, clickCount: s.clickCount + 1 }));
  };

  const openUltimateWindow = () => {
    if (!get().canUltimate) set({ canUltimate: true });
    iptal(ultimateTimer);
    ultimateTimer = setTimeout(() => set({ canUltimate: false }), PENCERE_MS);
    // Normal/Dash canOmegatsu'yu ÖLDÜRMEZ (iOS 2026-05-05 düzeltmesi).
  };

  const openOmegatsuWindow = () => {
    if (!get().canOmegatsu) set({ canOmegatsu: true });
    iptal(omegatsuTimer);
    omegatsuTimer = setTimeout(() => set({ canOmegatsu: false }), PENCERE_MS);
  };

  const iyimser = (ek: number) => set(s => ({ rawCombo: `${yerelCombo(s.rawCombo) + ek}` }));

  return {
    rawCombo: '0',
    rawScore: '0',
    displayScore: '0',
    isOmegatsuActive: false,
    isOmegatsuTriggered: false,
    lastP1xEarned: '0',
    ultimateSayisi: 0,
    fireStacks: 0,
    omegatsuResult: null,
    bestScore: '0',
    lastRejection: null,
    canUltimate: false,
    canOmegatsu: false,
    isOverlayVisible: false,
    slashTrigger: 0,
    clickCount: 0,
    cps: 0,
    cpc: 0,
    lastWindowTime: Date.now(),
    equippedItems: {},

    bagla: gonder => {
      gonderici = gonder;
    },

    /** Dokunuş → Normal (+1). 1,9 sn Ultimate penceresi açılır. */
    sendNormal: () => {
      iyimser(1);
      sendRaw('Normal');
      openUltimateWindow();
    },

    /** Kaydırma → Dash (+3). */
    sendDash: () => {
      iyimser(3);
      sendRaw('Dash');
      openUltimateWindow();
    },

    /** ⚡ → Ultimate: combo SUNUCUDA tüketilir ve ödenir; düşüş hemen kabul edilir. */
    sendUltimate: () => {
      if (!get().canUltimate) return;
      forceAcceptNextServer = true;
      sendRaw('Ultimate');
      set({ canUltimate: false });
      iptal(ultimateTimer);
      openOmegatsuWindow();
    },

    /** Onegetsu (+10; bedeli sunucuda). Faz içinde gönderilmez. */
    sendOnegetsu: () => {
      if (get().isOmegatsuActive) return;
      iyimser(10);
      sendRaw('Onegetsu');
    },

    /** 🌙 → Omegatsu (3,7 sn boss fazı). */
    sendOmegatsu: () => {
      if (!get().canOmegatsu) return;
      sendRaw('Omegatsu');
      set({ canOmegatsu: false, isOverlayVisible: true });
      iptal(omegatsuTimer);
      iptal(overlayTimer);
      overlayTimer = setTimeout(() => set({ isOverlayVisible: false }), OVERLAY_YEDEK_MS);
    },

    /** Faz içi dokunuş: Normal fazda +10 (1 × 10), Onegetsu +100 (K-LFA-2). */
    recordOmegatsuTap: (onegetsu = false) => {
      iyimser(onegetsu ? 100 : 10);
      sendRaw(onegetsu ? 'Onegetsu' : 'Normal');
    },

    /** Faz içi kaydırma: Dash +30. */
    recordOmegatsuSwipe: () => {
      iyimser(30);
      sendRaw('Dash');
    },

    applyStateUpdate: state => {
      const s = get();
      const now = Date.now();
      const sunucuCombo = yerelCombo(state.rawCombo);
      const yerel = yerelCombo(s.rawCombo);
      // Stale-guard: aktif oyunda combo monotoniktir. Sunucudan gelen daha
      // DÜŞÜK (ama > 0) combo son DOKUNUŞTAN kısa süre sonra geldiyse
      // gecikmiş karedir → atlanır. Sıfır = gerçek reset; eşit/yüksek = kabul.
      const bayat = sunucuCombo < yerel && sunucuCombo > 0 && now - lastLocalComboTime < BAYAT_KORUMA_MS;
      const zorla = forceAcceptNextServer;
      const yama: Partial<LFAState> = {};
      if ((zorla || !bayat) && state.rawCombo !== s.rawCombo) {
        yama.rawCombo = state.rawCombo;
        if (zorla) forceAcceptNextServer = false;
      }
      if (state.rawScore !== s.rawScore) yama.rawScore = state.rawScore;
      if (state.displayScore !== s.displayScore) yama.displayScore = state.displayScore;
      if (state.isOmegatsuActive !== s.isOmegatsuActive) yama.isOmegatsuActive = state.isOmegatsuActive;
      if (state.isOmegatsuTriggered !== s.isOmegatsuTriggered) yama.isOmegatsuTriggered = state.isOmegatsuTriggered;
      if (typeof state.p1xEarned === 'string' && state.p1xEarned !== '0') {
        yama.lastP1xEarned = state.p1xEarned;
        yama.ultimateSayisi = s.ultimateSayisi + 1;
      }
      const stacks = typeof state.fireStacks === 'number' ? state.fireStacks : 0;
      if (stacks !== s.fireStacks) yama.fireStacks = stacks;
      // Ölçüm penceresi (para değil): 10 sn dolunca combo artışı / sn ve / dokunuş.
      const gecen = now - s.lastWindowTime;
      if (gecen >= OLCUM_PENCERESI_MS) {
        const artis = Math.max(0, sunucuCombo - pencereCombo);
        yama.cps = Math.round((artis / (gecen / 1000)) * 10) / 10;
        yama.cpc = pencereDokunus > 0 ? Math.round((artis / pencereDokunus) * 10) / 10 : 0;
        yama.lastWindowTime = now;
        pencereCombo = sunucuCombo;
        pencereDokunus = 0;
      }
      if (Object.keys(yama).length > 0) set(yama);
    },

    applyOmegatsuResult: sonuc => {
      iptal(overlayTimer);
      const s = get();
      const best = yerelCombo(sonuc.score) > yerelCombo(s.bestScore) ? sonuc.score : s.bestScore;
      set({ omegatsuResult: sonuc, isOverlayVisible: false, bestScore: best });
    },

    /** Sunucu reddetti: iyimser +N ekrana yazılmış olabilir; sıradaki durum bayat korumasız geçer. */
    applyRejection: red => {
      forceAcceptNextServer = true;
      set({ lastRejection: red });
    },

    clearOmegatsuResult: () => set({ omegatsuResult: null }),

    setEquippedItems: items => set({ equippedItems: items }),

    resetGame: () => {
      iptal(ultimateTimer);
      iptal(omegatsuTimer);
      iptal(overlayTimer);
      forceAcceptNextServer = false;
      pencereCombo = 0;
      pencereDokunus = 0;
      set({
        rawCombo: '0',
        rawScore: '0',
        displayScore: '0',
        isOmegatsuActive: false,
        isOmegatsuTriggered: false,
        omegatsuResult: null,
        lastRejection: null,
        lastP1xEarned: '0',
        ultimateSayisi: 0,
        bestScore: '0',
        canUltimate: false,
        canOmegatsu: false,
        isOverlayVisible: false,
        fireStacks: 0,
        clickCount: 0,
        cps: 0,
        cpc: 0,
        lastWindowTime: Date.now(),
      });
    },
  };
});

/** Türevler — tek `rawCombo` yazımından çıkar (iOS computed). */
export const selectCombo = (s: Pick<LFAState, 'rawCombo'>): number => yerelCombo(s.rawCombo);
export const selectComboPhase = (s: Pick<LFAState, 'rawCombo'>): LFAComboPhase => comboFazi(yerelCombo(s.rawCombo));
