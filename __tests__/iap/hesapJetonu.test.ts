import { hesapJetonu, sha256, utf8 } from '../../src/hook/iap/hesapJetonu';

/**
 * Vektörler sunucunun sınamasından alındı
 * (`Server/tests/store-provider/hesap-jetonu.test.ts`, Python ile bağımsız
 * hesaplanmış). Üç uygulama (Server · iOS · Android) bir bayt ayrışırsa her
 * jetonlu satın alma "başkasının" sayılır — bu test o sessiz kırılmanın
 * kapısıdır.
 */
const VEKTORLER: Array<[string, string]> = [
  ['Ab3dEfGhIjKlMnOpQrStUvWxYz12', '74f8c4f9-485f-85c0-a285-67f6bee5144e'],
  ['ç-ğ-ü', '44e008f2-a020-84da-bbbc-3ca6e7183d3a'],
];

const hex = (b: Uint8Array) => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');

describe('sha256 — saf TS uygulaması (Hermes crypto.subtle yok)', () => {
  it('boş girdi', () => {
    expect(hex(sha256(utf8('')))).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });
  it('abc', () => {
    expect(hex(sha256(utf8('abc')))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
  it('iki blok (56 bayt sınırı)', () => {
    expect(
      hex(sha256(utf8('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))),
    ).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
});

describe('hesapJetonu — Server ve iOS ile aynı UUID', () => {
  it.each(VEKTORLER)('%s → %s', (uid, beklenen) => {
    expect(hesapJetonu(uid)).toBe(beklenen);
  });
  it('RFC 9562 v8 biçimi', () => {
    expect(hesapJetonu('herhangi')).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
