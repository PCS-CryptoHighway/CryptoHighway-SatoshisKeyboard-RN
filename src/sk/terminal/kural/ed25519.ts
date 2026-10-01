/* eslint-disable no-bitwise -- Ed25519/SHA-512/base64 bit aritmetiği; dosya boyunca kasıtlı (emsal A-4 hesapJetonu.ts) */
/**
 * Ed25519 DOĞRULAMA (yalnız doğrulama; gizli anahtar yok) — A-9, 2026-10-01.
 *
 * Neden burada: imzalı işlem kaydının kanıtı OYUNCUNUN ELİNDE doğrulanır
 * (M1-D notu §3.6 · §9 D3). iOS bunu CryptoKit ile yapar; Hermes'te
 * `crypto.subtle` yok, depoda Ed25519 kütüphanesi yok ve A-4'ün emsali saf
 * TS'dir (`hesapJetonu.ts` SHA-256). Bağımlılık eklenmedi.
 *
 * Algoritma RFC 8032 §5.1.7, OpenSSL/CryptoKit ile aynı (kofaktörsüz) kontrol:
 *   S < L · A çözülür · k = SHA-512(R ‖ A ‖ M) mod L ·
 *   encode([S]B − [k]A) == R (bayt bayt).
 * Sunucu Node `crypto.sign(null, …)` (OpenSSL) ile imzalar; aynı kontrol.
 *
 * Kanıt: `__tests__/ed25519.test.ts` — RFC 8032 vektörleri 1–3 + Node
 * `crypto` ile üretilen anahtar/imza çiftleri + bozulma vakaları.
 * BigInt Hermes'te var (RN ≥ 0.70; uygulama `useCreateOrder`de zaten kullanır).
 */
import { sha512 } from './sha512';

const P = BigInt('0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed'); // 2^255 − 19
const L = BigInt('0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed');
const D = BigInt('0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3');
const SQRT_M1 = BigInt('0x2b8324804fc1df0b2b4d00993dfbd7a72f431806ad2fe478c4ee1b274a0ea0b0');
const BX = BigInt('0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a');
const BY = BigInt('0x6666666666666666666666666666666666666666666666666666666666666658');

const N0 = BigInt(0);
const N1 = BigInt(1);
const N2 = BigInt(2);
const N8 = BigInt(8);

const mod = (a: bigint, m = P): bigint => {
  const r = a % m;
  return r >= N0 ? r : r + m;
};

const us = (taban: bigint, ust: bigint): bigint => {
  let s = N1;
  let b = mod(taban);
  let e = ust;
  while (e > N0) {
    if (e & N1) s = mod(s * b);
    b = mod(b * b);
    e >>= N1;
  }
  return s;
};

const ters = (a: bigint): bigint => us(a, P - N2);

/** Genişletilmiş koordinat (X:Y:Z:T), x = X/Z, y = Y/Z, xy = T/Z. */
type Nokta = { X: bigint; Y: bigint; Z: bigint; T: bigint };

const SIFIR: Nokta = { X: N0, Y: N1, Z: N1, T: N0 };
const B: Nokta = { X: BX, Y: BY, Z: N1, T: mod(BX * BY) };

/** RFC 8032 §5.1.4 toplama (a = −1). */
const topla = (p: Nokta, q: Nokta): Nokta => {
  const A = mod((p.Y - p.X) * (q.Y - q.X));
  const Bv = mod((p.Y + p.X) * (q.Y + q.X));
  const C = mod(N2 * p.T * q.T * D);
  const Dv = mod(N2 * p.Z * q.Z);
  const E = Bv - A;
  const F = Dv - C;
  const G = Dv + C;
  const H = Bv + A;
  return { X: mod(E * F), Y: mod(G * H), Z: mod(F * G), T: mod(E * H) };
};

const katla = (p: Nokta, k: bigint): Nokta => {
  let r = SIFIR;
  let q = p;
  let e = k;
  while (e > N0) {
    if (e & N1) r = topla(r, q);
    q = topla(q, q);
    e >>= N1;
  }
  return r;
};

const eksi = (p: Nokta): Nokta => ({ X: mod(-p.X), Y: p.Y, Z: p.Z, T: mod(-p.T) });

const leSayi = (b: Uint8Array): bigint => {
  let n = N0;
  for (let i = b.length - 1; i >= 0; i--) n = (n << N8) | BigInt(b[i]);
  return n;
};

const kodla = (p: Nokta): Uint8Array => {
  const zi = ters(p.Z);
  const x = mod(p.X * zi);
  let y = mod(p.Y * zi);
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = Number(y & BigInt(255));
    y >>= N8;
  }
  if (x & N1) out[31] |= 0x80;
  return out;
};

/** RFC 8032 §5.1.3 nokta çözme; geçersizse `null`. */
const coz = (b: Uint8Array): Nokta | null => {
  if (b.length !== 32) return null;
  const kopya = b.slice();
  const xIsareti = (kopya[31] & 0x80) >> 7;
  kopya[31] &= 0x7f;
  const y = leSayi(kopya);
  if (y >= P) return null;
  const u = mod(y * y - N1);
  const v = mod(D * y * y + N1);
  // x = u v³ (u v⁷)^((p−5)/8)
  let x = mod(u * us(v, BigInt(3)) * us(mod(u * us(v, BigInt(7))), (P - BigInt(5)) / N8));
  const vx2 = mod(v * x * x);
  if (vx2 === u) {
    // kök bulundu
  } else if (vx2 === mod(-u)) {
    x = mod(x * SQRT_M1);
  } else {
    return null;
  }
  if (x === N0 && xIsareti === 1) return null;
  if (Number(x & N1) !== xIsareti) x = mod(-x);
  return { X: x, Y: y, Z: N1, T: mod(x * y) };
};

const esit = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.length !== b.length) return false;
  let fark = 0;
  for (let i = 0; i < a.length; i++) fark |= a[i] ^ b[i];
  return fark === 0;
};

/**
 * `true` yalnız imza bu açık anahtarla bu mesaj için GEÇERLİYSE. Biçim hatası
 * (boy, nokta, S ≥ L) `false`tır — doğrulanamayan imza geçerli sayılmaz.
 */
export function ed25519Dogrula(acikAnahtar: Uint8Array, mesaj: Uint8Array, imza: Uint8Array): boolean {
  if (acikAnahtar.length !== 32 || imza.length !== 64) return false;
  const A = coz(acikAnahtar);
  if (!A) return false;
  const Rb = imza.slice(0, 32);
  const S = leSayi(imza.slice(32, 64));
  if (S >= L) return false;
  const girdi = new Uint8Array(32 + 32 + mesaj.length);
  girdi.set(Rb, 0);
  girdi.set(acikAnahtar, 32);
  girdi.set(mesaj, 64);
  const k = mod(leSayi(sha512(girdi)), L);
  const sol = topla(katla(B, S), katla(eksi(A), k));
  return esit(kodla(sol), Rb);
}
