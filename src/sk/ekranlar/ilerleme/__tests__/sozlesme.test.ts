/**
 * A-18 · yol ↔ Server SÖZLEŞME testi (ANDROID-PARITE §3: her dilim tsc + jest
 * + nöbet + yol↔Server sözleşmesiyle kapanır).
 *
 *  1. İstemci yolları KAYNAKTAN okunur (A-1'in AST tarayıcısı, yalnız bu
 *     klasör) ve tam küme beklenene eşittir — sessiz eklenen/silinen uç yok.
 *  2. Her yol Server'ın Express tablosunda var: snapshot (`server-rotalar.json`)
 *     + yerel Server kopyası varsa CANLI tablo.
 *  3. Çözümleyicinin okuduğu HER alan Server `origin/sk` kaynağında geçer
 *     (`git show`, çalışma ağacına dokunulmaz). Server yoksa ⚪ ölçülemedi:
 *     test atlanır ve adıyla yazılır, yeşil sayılmaz.
 */
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { istemciYollari, eslesir } = require('../../../../services/__contract__/istemci-yollari');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { rotaTablosu } = require('../../../../services/__contract__/rotalar-uret');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const snapshot = require('../../../../services/__contract__/server-rotalar.json');

const SRC = path.resolve(__dirname, '../../../..');
const KLASOR = 'src/sk/ekranlar/ilerleme/';

const BEKLENEN = [
  'GET /intel/progress',
  'POST /intel/streak/ceremony-ack',
  'GET /daily-challenge/today',
  'GET /daily-challenge/status',
  'POST /daily-challenge/claim',
  'GET /rewards/campaigns/active',
  'GET /season/home',
  'GET /tally',
  'POST /tally/draw',
].sort();

/** Çözümleyicinin okuduğu alanlar → Server'da onları yazan dosya(lar). */
export const ALAN_SOZLESMESI: ReadonlyArray<{ uc: string; dosyalar: string[]; alanlar: string[] }> = [
  {
    uc: 'GET /intel/progress',
    dosyalar: ['src/features/mission/mission.progress.service.ts'],
    alanlar: [
      'currentStreak', 'longestStreak', 'totalExecutions', 'signalLevel', 'signalXp', 'paidTier', 'lastActiveDate',
      'currentChainCount', 'longestChainCount', 'bestPeakAps', 'dailyRewardEligible',
      'streakBroken', 'brokenFrom', 'brokenAt', 'pendingCeremony', 'sealedMilestoneCount',
      // basamak töreni satırı
      'day', 'code', 'markAsset', 'titleEn', 'titleTr', 'retro',
    ],
  },
  { uc: 'POST /intel/streak/ceremony-ack', dosyalar: ['src/features/mission/mission.progress.service.ts', 'src/features/mission/mission.controller.ts'], alanlar: ['days', 'acked'] },
  {
    uc: 'GET /daily-challenge/*',
    dosyalar: ['src/features/daily-challenge/daily-challenge.service.ts', 'src/features/daily-challenge/daily-challenge.config.ts'],
    alanlar: [
      'date', 'modifier', 'resetsAt', 'serverTime', 'marketOffer', 'upcoming',
      'id', 'title', 'description', 'bonusMultiplier', 'targetScore',
      'coin', 'side', 'direction', 'sizeP1x', 'leverage', 'note',
      'currentChain', 'targetChain', 'hasMet', 'claimed', 'rewardP1x',
      'success', 'alreadyClaimed', 'newP1xBalance', 'reason',
    ],
  },
  {
    uc: 'GET /rewards/campaigns/active',
    dosyalar: ['src/features/reward/campaign/reward.campaign.service.ts'],
    alanlar: ['id', 'name', 'type', 'durationDays', 'isActive', 'totalPotentialRewardUsd', 'maxParticipants', 'currentParticipants', 'description', 'createdAt'],
  },
  { uc: 'GET /season/home', dosyalar: ['src/features/season/season.service.ts'], alanlar: ['available'] },
  {
    uc: 'GET /tally · POST /tally/draw',
    dosyalar: ['src/features/tally/tally.service.ts', 'src/features/tally/tally.controller.ts'],
    alanlar: ['strokes', 'events', 'drawn', 'ceiling', 'knots', 'family', 'subject', 'knot', 'sigilId', 'drawnAt', 'replayed'],
  },
];

const cagrilar: Array<{ key: string | null; yer: string }> = istemciYollari(SRC).filter((c: { yer: string }) =>
  c.yer.startsWith(KLASOR),
);

describe('A-18 sözleşme · istemci yolları', () => {
  it('klasörün çağırdığı uçlar tam olarak beklenen dokuz', () => {
    expect(cagrilar.filter(c => c.key === null)).toEqual([]);
    expect([...new Set(cagrilar.map(c => c.key))].sort()).toEqual(BEKLENEN);
  });
  it('her uç Server rota tablosunda (snapshot)', () => {
    const anahtarlar: string[] = snapshot.rotalar.map((r: { key: string }) => r.key);
    const kirik = cagrilar.filter(c => !anahtarlar.some(s => eslesir(c.key, s))).map(c => `${c.key} ${c.yer}`);
    expect(kirik).toEqual([]);
  });

  const serverDir = process.env.SK_SERVER_DIR || path.resolve(SRC, '../../Server');
  const canliVar = fs.existsSync(path.join(serverDir, 'src', 'app.ts'));
  (canliVar ? it : it.skip)(`her uç CANLI Server tablosunda (${serverDir})`, () => {
    const canli = rotaTablosu(serverDir);
    const anahtarlar: string[] = canli.rotalar.map((r: { key: string }) => r.key);
    const kirik = cagrilar.filter(c => !anahtarlar.some(s => eslesir(c.key, s))).map(c => `${c.key} ${c.yer}`);
    expect(kirik).toEqual([]);
  });
});

/** Server `origin/sk` dosyası — çalışma ağacı değil, git nesnesi (salt okunur). */
const serverDosyasi = (dir: string, dosya: string): string | undefined => {
  try {
    return execFileSync('git', ['-C', dir, 'show', `origin/sk:${dosya}`], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  } catch {
    return undefined;
  }
};

describe('A-18 sözleşme · alan adları Server origin/sk kaynağında', () => {
  const serverDir = process.env.SK_SERVER_DIR || path.resolve(SRC, '../../Server');
  const gitVar = fs.existsSync(path.join(serverDir, '.git'));
  for (const s of ALAN_SOZLESMESI) {
    (gitVar ? it : it.skip)(`${s.uc}: ${s.alanlar.length} alan`, () => {
      const kaynak = s.dosyalar.map(d => serverDosyasi(serverDir, d));
      expect(kaynak.every(k => typeof k === 'string')).toBe(true);
      const metin = kaynak.join('\n');
      const eksik = s.alanlar.filter(a => !new RegExp(`\\b${a}\\b\\s*[:?,}]|\\b${a}\\b\\s*$|\\.${a}\\b`, 'm').test(metin));
      expect(eksik).toEqual([]);
    });
  }
  (gitVar ? it : it.skip)('Server TallyOlayi `at` TAŞIMIYOR — RN bu alanı isteğe bağlı okur (iOS zorunlu sanıyor)', () => {
    const k = serverDosyasi(serverDir, 'src/features/tally/tally.service.ts') ?? '';
    const blok = /export interface TallyOlayi \{([^}]*)\}/.exec(k)?.[1] ?? '';
    expect(blok).toMatch(/strokes/);
    expect(blok).not.toMatch(/\bat\b/);
  });
});
