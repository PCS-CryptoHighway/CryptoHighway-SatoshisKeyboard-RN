/**
 * İmza zinciri (A-9): SHA-512 · Ed25519 doğrulama · kanon · kayıt doğrulaması.
 *
 *  Z1 — SHA-512 Node `crypto` ile bayt bayt (boş, kısa, blok sınırları, uzun).
 *  Z2 — RFC 8032 §7.1 vektörleri 1–3 doğrulanır; tek bit bozulunca düşer.
 *  Z3 — Node `crypto.sign(null, …)` (sunucunun imzalama yolu, OpenSSL) ile
 *       üretilen 12 rastgele anahtar/mesaj/imza üçlüsü doğrulanır; başka
 *       anahtarla, başka mesajla, S ≥ L ile düşer.
 *  Z4 — Kanon Server `canonicalTrade` biçimi: alan sırası, `toFixed(8)`,
 *       `waived=false`, `mode` fun → play, `|costs=` sonda.
 *  Z5 — `kaydiDogrula`: sunucunun imzaladığı kanonla geçerli; imzalı her
 *       alan (pnlNetUsd · reason · exitPrice · costs.total · mode · closedAt)
 *       bozulunca geçersiz; imzasız kayıt denenmez (null); anahtar kimliği
 *       tutmazsa geçersiz.
 */
import { createHash, generateKeyPairSync, randomBytes, sign } from 'crypto';
import { sha512 } from '../kural/sha512';
import { ed25519Dogrula } from '../kural/ed25519';
import { base64Coz, kaydiDogrula, kanonaCevir, kanonikMetin, kisaKod, utf8, type ImzaliKayitDTO } from '../kural/kanon';

const hex = (h: string) => Uint8Array.from(Buffer.from(h, 'hex'));

describe('Z1 · SHA-512', () => {
  for (const boy of [0, 1, 3, 55, 111, 112, 113, 127, 128, 129, 255, 1000]) {
    it(`${boy} bayt Node ile aynı`, () => {
      const veri = randomBytes(boy);
      expect(Buffer.from(sha512(Uint8Array.from(veri))).toString('hex')).toBe(
        createHash('sha512').update(veri).digest('hex'),
      );
    });
  }
});

describe('Z2 · RFC 8032 §7.1', () => {
  const vakalar = [
    {
      pub: 'd75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a',
      msg: '',
      sig: 'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b',
    },
    {
      pub: '3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c',
      msg: '72',
      sig: '92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00',
    },
    {
      pub: 'fc51cd8e6218a1a38da47ed00230f0580816ed13ba3303ac5deb911548908025',
      msg: 'af82',
      sig: '6291d657deec24024827e69c3abe01a30ce548a284743a445e3680d7db5ac3ac18ff9b538d16f290ae67f760984dc6594a7c15e9716ed28dc027beceea1ec40a',
    },
  ];
  vakalar.forEach((v, i) => {
    it(`vektör ${i + 1} geçerli, bozulunca düşer`, () => {
      expect(ed25519Dogrula(hex(v.pub), hex(v.msg), hex(v.sig))).toBe(true);
      const bozuk = hex(v.sig);
      bozuk[5] = bozuk[5] === 0 ? 1 : 0; // tek bayt bozulur
      expect(ed25519Dogrula(hex(v.pub), hex(v.msg), bozuk)).toBe(false);
    });
  });
});

const ham = (k: ReturnType<typeof generateKeyPairSync>['publicKey']) =>
  Uint8Array.from((k.export({ type: 'spki', format: 'der' }) as Buffer).subarray(12));

describe('Z3 · Node crypto (sunucunun imzalama yolu)', () => {
  it('12 rastgele üçlü geçerli; yanlış anahtar/mesaj/S ≥ L düşer', () => {
    for (let i = 0; i < 12; i++) {
      const k = generateKeyPairSync('ed25519');
      const baska = generateKeyPairSync('ed25519');
      const mesaj = randomBytes(1 + i * 37);
      const imza = Uint8Array.from(sign(null, mesaj, k.privateKey));
      expect(ed25519Dogrula(ham(k.publicKey), Uint8Array.from(mesaj), imza)).toBe(true);
      expect(ed25519Dogrula(ham(baska.publicKey), Uint8Array.from(mesaj), imza)).toBe(false);
      const m2 = Uint8Array.from(mesaj);
      m2[0] = (m2[0] + 1) % 256;
      expect(ed25519Dogrula(ham(k.publicKey), m2, imza)).toBe(false);
    }
    // S alanı L'ye eşit ya da büyükse biçim hatası (yumuşak kabul yok).
    const k = generateKeyPairSync('ed25519');
    const imza = Uint8Array.from(sign(null, Buffer.from('x'), k.privateKey));
    imza.fill(0xff, 32);
    expect(ed25519Dogrula(ham(k.publicKey), utf8('x'), imza)).toBe(false);
    expect(ed25519Dogrula(new Uint8Array(31), utf8('x'), imza)).toBe(false);
  });
});

const kayit = (ek: Partial<ImzaliKayitDTO> = {}): ImzaliKayitDTO => ({
  id: '6f7d0c1e-2b44-4c55-9d0e-5f1a2b3c4d5e',
  marketId: 'BTC',
  side: 'long',
  mode: 'fun',
  leverage: 1,
  marginUsd: 250,
  sizeUsd: 250,
  entryPrice: 81234.56789,
  exitPrice: 81300.1,
  openedAt: '2026-10-01T10:00:00.123Z',
  closedAt: '2026-10-01T10:44:00.456Z',
  reason: 'take-profit',
  payoutUsd: 249.95,
  pnlNetUsd: -0.05,
  pnlPct: -0.02,
  costs: { total: 0.70123456789 },
  signature: null,
  signatureKeyId: null,
  signatureVersion: null,
  ...ek,
});

describe('Z4 · kanon (Server canonicalTrade V2)', () => {
  it('alan sırası, toFixed(8), waived, mode adı, costs sonda', () => {
    const k = kanonaCevir(kayit())!;
    expect(kanonikMetin(k)).toBe(
      'id=6f7d0c1e-2b44-4c55-9d0e-5f1a2b3c4d5e|marketId=BTC|side=long|leverage=1.00000000|margin=250.00000000' +
        '|size=250.00000000|entryPrice=81234.56789000|exitPrice=81300.10000000|openedAt=1790848800123.00000000' +
        '|closedAt=1790851440456.00000000|reason=take-profit|payout=249.95000000|pnlNet=-0.05000000|mode=play' +
        '|waived=false|pnlPct=-0.02000000|costs=0.70123457',
    );
    expect(kanonaCevir(kayit({ mode: 'ranked' }))!.mode).toBe('craft');
    expect(kanonaCevir(kayit({ openedAt: 'bozuk' }))).toBeNull();
  });
});

describe('Z5 · kaydiDogrula', () => {
  const k = generateKeyPairSync('ed25519');
  const acikHam = Buffer.from(ham(k.publicKey));
  const keyId = createHash('sha256').update(acikHam).digest('hex').slice(0, 16);
  const anahtar = { keyId, publicKey: acikHam.toString('base64'), alg: 'ed25519' };
  const imzali = (t: ImzaliKayitDTO): ImzaliKayitDTO => {
    const metin = kanonikMetin(kanonaCevir(t)!);
    return {
      ...t,
      signature: sign(null, Buffer.from(metin, 'utf8'), k.privateKey).toString('base64'),
      signatureKeyId: keyId,
      signatureVersion: 'v2-ed25519',
    };
  };

  it('imzalı kayıt geçerli; kısa kod 10 karakter + …', () => {
    const t = imzali(kayit());
    expect(kaydiDogrula(t, anahtar)).toBe('gecerli');
    expect(kisaKod(t)).toBe(t.signature!.slice(0, 10) + '…');
  });

  it.each([
    ['pnlNetUsd', { pnlNetUsd: 0.05 }],
    ['reason', { reason: 'manual' }],
    ['exitPrice', { exitPrice: 81300.11 }],
    ['costs.total', { costs: { total: 0.7 } }],
    ['mode', { mode: 'ranked' }],
    ['closedAt', { closedAt: '2026-10-01T10:44:00.457Z' }],
  ] as const)('imzadan sonra %s bozulunca geçersiz', (_ad, bozma) => {
    const t = imzali(kayit());
    expect(kaydiDogrula({ ...t, ...bozma } as ImzaliKayitDTO, anahtar)).toBe('gecersiz');
  });

  it('imzasız kayıt denenmez · anahtar yoksa denenmez · başka keyId geçersiz', () => {
    expect(kaydiDogrula(kayit(), anahtar)).toBeNull();
    expect(kisaKod(kayit())).toBeNull();
    expect(kaydiDogrula(imzali(kayit()), null)).toBeNull();
    expect(kaydiDogrula(imzali(kayit()), { ...anahtar, keyId: '0000000000000000' })).toBe('gecersiz');
  });

  it('base64 çözücü Buffer ile aynı; bozuk girdi null', () => {
    const b = randomBytes(64);
    expect(Buffer.from(base64Coz(b.toString('base64'))!).equals(b)).toBe(true);
    expect(base64Coz('ab$c')).toBeNull();
  });
});
