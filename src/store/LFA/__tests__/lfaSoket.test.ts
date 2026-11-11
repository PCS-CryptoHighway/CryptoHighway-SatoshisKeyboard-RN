/// <reference types="node" />
/**
 * LFA soket köprüsü ↔ Server `lfa.socket.ts` / `lfa.types.ts` / `lfa.config.ts`
 * (tek kaynak, salt okunur). Server klasörü yoksa ⚪ ölçülemedi; klasör var ama
 * dosya yoksa KIRMIZI (tools/jest/kardesDepo.ts). Davranış testleri sahte soketle.
 */
import * as fs from 'fs';
import * as path from 'path';
import {
  LFA_EYLEMLERI,
  LFA_GELEN_TIPLER,
  LFA_GONDERI_ALANLARI,
  LFA_SABITLERI,
  lfaGonderisi,
  lfaSoketKopru,
  type LfaSoketTepkileri,
  lfaDusenVurusDinle,
  lfaKutusu,
} from '../lfaSoket';
import { selectCombo, useLFAStore } from '../LFAStore';
import type { WSMessageIn, WSMessageOut } from '../../../providers/WebSocketProvider/types';
import { kardes, olcumluBlok } from '../../../../tools/jest/kardesDepo';

const serverDepo = kardes('Server');
const serverDizini = serverDepo.dizin('src/features/lfa/lfa.socket.ts');
const oku = (goreli: string) => fs.readFileSync(path.join(serverDizini!, goreli), 'utf8');
const sirali = (xs: Iterable<string>) => Array.from(new Set(xs)).sort();

olcumluBlok(serverDepo)('LFA WS sözleşmesi (Server aynası)', () => {
  it('sunucunun yolladığı lfa:* tipleri = LFA_GELEN_TIPLER', () => {
    const kaynak = oku('src/features/lfa/lfa.socket.ts') + oku('src/sockets/wssOnline.ts');
    const sunucu = [...kaynak.matchAll(/type:\s*'(lfa:[a-z_]+)'/g)].map(m => m[1]);
    expect(sirali(LFA_GELEN_TIPLER)).toEqual(sirali(sunucu));
  });

  it('LFActionEnum = LFA_EYLEMLERI · payload alanları = LFA_GONDERI_ALANLARI', () => {
    const tipler = oku('src/features/lfa/lfa.types.ts');
    const e = /LFActionEnum\s*=\s*z\.enum\(\[([^\]]*)\]/.exec(tipler);
    expect(e).not.toBeNull();
    expect(sirali(LFA_EYLEMLERI)).toEqual(sirali([...e![1].matchAll(/["']([A-Za-z]+)["']/g)].map(m => m[1])));
    const p = /LFActionPayloadSchema\s*=\s*z\.object\(\{([\s\S]*?)\}\)/.exec(tipler);
    expect(p).not.toBeNull();
    const alanlar = [...p![1].matchAll(/^\s*(\w+)\s*:/gm)].map(m => m[1]);
    expect(sirali(LFA_GONDERI_ALANLARI)).toEqual(sirali(alanlar));
    const gonderi = lfaGonderisi('Normal', 1_700_000_000_000);
    expect(sirali(Object.keys(gonderi.payload as object))).toEqual(sirali(alanlar));
  });

  it('zincir penceresi ve Omegatsu fazı Server lfa.config.ts ile aynı', () => {
    const cfg = oku('src/features/lfa/lfa.config.ts');
    expect(Number(/DECAY_WINDOW_MS:\s*(\d+)/.exec(cfg)![1])).toBe(LFA_SABITLERI.DECAY_WINDOW_MS);
    expect(Number(/OMEGATSU_PHASE_MS:\s*(\d+)/.exec(cfg)![1])).toBe(LFA_SABITLERI.OMEGATSU_PHASE_MS);
  });

  it('Server lfa.socket.ts ±30 sn zaman damgası penceresi — gönderi ms ve pozitif', () => {
    expect(oku('src/features/lfa/lfa.socket.ts')).toMatch(/>\s*30000/);
    const g = lfaGonderisi('Dash') as { payload: { timestamp: number } };
    expect(Math.abs(Date.now() - g.payload.timestamp)).toBeLessThan(1000);
    expect(g.payload.timestamp).toBeGreaterThan(0);
  });
});

const sahteSoket = (baslangicAcik = true) => {
  const gonderilen: WSMessageOut[] = [];
  const dinleyiciler = new Set<(m: WSMessageIn) => void>();
  const baglanti = new Set<(acik: boolean) => void>();
  let acik = baslangicAcik;
  return {
    gonderilen,
    ac: (v: boolean) => {
      acik = v;
      baglanti.forEach(f => f(v));
    },
    ws: {
      sendMessage: (m: WSMessageOut) => {
        if (!acik) return false;
        gonderilen.push(m);
        return true;
      },
      baglantiDinle: (fn: (v: boolean) => void) => {
        fn(acik);
        baglanti.add(fn);
        return () => {
          baglanti.delete(fn);
        };
      },
      subscribeMessages: (fn: (m: WSMessageIn) => void) => {
        dinleyiciler.add(fn);
        return () => {
          dinleyiciler.delete(fn);
        };
      },
    },
    yayinla: (m: WSMessageIn) => dinleyiciler.forEach(fn => fn(m)),
    abone: () => dinleyiciler.size,
  };
};

const tepkiler = (): LfaSoketTepkileri & { kayit: string[] } => {
  const kayit: string[] = [];
  return {
    kayit,
    cuzdaniBayatlat: () => kayit.push('cuzdan'),
    kutla: p => kayit.push(`kutla:${p}`),
    reddet: r => kayit.push(`red:${r}`),
    omegatsuBitti: s => kayit.push(`omegatsu:${s.score}`),
  };
};

describe('lfaSoketKopru — tek soket, sunucu durumu store\'u ezer', () => {
  beforeEach(() => useLFAStore.getState().resetGame());

  it('store göndericisi WebSocketProvider\'ın sendMessage\'ıdır; ikinci soket yok', () => {
    const s = sahteSoket();
    const birak = lfaSoketKopru(s.ws, tepkiler());
    expect(s.abone()).toBe(1);
    useLFAStore.getState().sendNormal();
    expect(s.gonderilen).toHaveLength(1);
    expect(s.gonderilen[0].type).toBe('lfa:action');
    expect((s.gonderilen[0].payload as { action: string }).action).toBe('Normal');
    birak();
    expect(s.abone()).toBe(0);
    useLFAStore.getState().sendNormal();
    expect(s.gonderilen).toHaveLength(1); // çözüldükten sonra gönderilmez
  });

  it('lfa:state_update store\'a yazılır; p1xEarned ≠ "0" → cüzdan bayat + kutlama (sayı payload\'dan kopyalanmaz)', () => {
    const s = sahteSoket();
    const t = tepkiler();
    const birak = lfaSoketKopru(s.ws, t);
    s.yayinla({
      type: 'lfa:state_update',
      payload: { rawCombo: '42', displayCombo: '42', rawScore: '0', displayScore: '0', isOmegatsuActive: false, isOmegatsuTriggered: false, p1xEarned: '0', fireStacks: 2 },
    });
    expect(selectCombo(useLFAStore.getState())).toBe(42);
    expect(useLFAStore.getState().fireStacks).toBe(2);
    expect(t.kayit).toEqual([]);
    s.yayinla({
      type: 'lfa:state_update',
      payload: { rawCombo: '2', displayCombo: '2', rawScore: '0', displayScore: '0', isOmegatsuActive: false, isOmegatsuTriggered: false, p1xEarned: '4200', fireStacks: 0 },
    });
    expect(t.kayit).toEqual(['cuzdan', 'kutla:4200']);
    expect(useLFAStore.getState().lastP1xEarned).toBe('4200');
    birak();
  });

  it('lfa:action_rejected ve lfa:omegatsu_result tepkileri; bozuk yük yok sayılır', () => {
    const s = sahteSoket();
    const t = tepkiler();
    const birak = lfaSoketKopru(s.ws, t);
    s.yayinla({ type: 'lfa:action_rejected', payload: { reason: 'INSUFFICIENT_P1X_FOR_ONEGETSU' } });
    s.yayinla({
      type: 'lfa:omegatsu_result',
      payload: { score: '99', displayScore: '99', peakAPS: '7', dropTier: 'Basic', drop: null, dailyP1xReward: '0', isFirstChainOfDay: false, ranked: false, rankedReason: 'APS_VARIANCE' },
    });
    s.yayinla({ type: 'lfa:state_update', payload: { rawCombo: 5 } });
    s.yayinla({ type: 'lfa:omegatsu_result', payload: null });
    s.yayinla({ type: 'market:price_update', payload: { prices: { BTC: 1 } } });
    expect(t.kayit).toEqual(['red:INSUFFICIENT_P1X_FOR_ONEGETSU', 'omegatsu:99']);
    expect(useLFAStore.getState().omegatsuResult?.ranked).toBe(false);
    expect(selectCombo(useLFAStore.getState())).toBe(0);
    birak();
  });
});

describe('X114-D4-5 · köprü vuruş kutusundan geçer (iOS LFA Tap Outbox)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useLFAStore.getState().resetGame();
  });
  afterEach(() => jest.useRealTimers());

  it('soket açıkken köprü kurulursa vuruş hemen gider (bugünkü durum ilk anda okunur)', () => {
    const s = sahteSoket(true);
    const birak = lfaSoketKopru(s.ws, tepkiler());
    useLFAStore.getState().sendNormal();
    expect(s.gonderilen).toHaveLength(1);
    birak();
  });

  it('kopukken vuruş ATILMAZ; bağlantı gelince insan temposuyla akar, damga vuruş anı', () => {
    const s = sahteSoket(false);
    const birak = lfaSoketKopru(s.ws, tepkiler());
    const t0 = Date.now();
    useLFAStore.getState().sendNormal();
    jest.advanceTimersByTime(150);
    useLFAStore.getState().sendDash();
    expect(s.gonderilen).toHaveLength(0);
    expect(lfaKutusu()?.bekleyen).toBe(2);
    s.ac(true);
    expect(s.gonderilen).toHaveLength(1);
    jest.advanceTimersByTime(150);
    expect(s.gonderilen.map(m => (m.payload as { timestamp: number }).timestamp - t0)).toEqual([0, 150]);
    birak();
    expect(lfaKutusu()).toBeNull();
  });

  it('25 sn+ eski vuruş düşer ve oyun ekranına bildirilir', () => {
    const s = sahteSoket(false);
    const birak = lfaSoketKopru(s.ws, tepkiler());
    const duyulan: number[] = [];
    const dinle = lfaDusenVurusDinle(n => duyulan.push(n));
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendNormal();
    jest.advanceTimersByTime(26_000);
    s.ac(true);
    expect(duyulan).toEqual([2]);
    expect(s.gonderilen).toHaveLength(0);
    dinle();
    birak();
  });
});
