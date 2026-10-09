/**
 * Kardeş depo kaynağı — TEK KURAL (RN Blok 162). iOS ve Server'ı `git show` ile okuyan her
 * araç/test kökü ve ref'i buradan alır (Python eşi `tools/nobet/ortak.py › kardes_kaynak`,
 * aynı ad + aynı sıra; nöbet `tools/nobet/kardes_ref.py` K1–K3). Env yoksa `../<ad>` @ `origin/sk`.
 *   iOS    kök `SK_IOS_KOK` → `SK_IOS_DIR` → ../IOS       · ref `SK_IOS_REF`
 *   Server kök `SK_SERVER_DIR` → `SK_AYNA_SERVER` → ../Server · ref `SK_SERVER_REF`
 * Göreli yol depo kökünden çözülür (araçlar kökten koşar).
 * CLI (kabuk betikleri): `node tools/jest/kardesRef.js IOS kok|ref`
 */
const path = require('path');

const DEPO_KOKU = path.resolve(__dirname, '../..');
const VARSAYILAN_REF = 'origin/sk';
const KURAL = {
  IOS: { kok: ['SK_IOS_KOK', 'SK_IOS_DIR'], ref: 'SK_IOS_REF', klasor: 'IOS' },
  Server: { kok: ['SK_SERVER_DIR', 'SK_AYNA_SERVER'], ref: 'SK_SERVER_REF', klasor: 'Server' },
};

/**
 * @param {'IOS' | 'Server'} ad
 * @param {Record<string, string | undefined>} [ortam]
 * @returns {{ kok: string, ref: string }}
 */
function kardesKaynak(ad, ortam = process.env) {
  const k = KURAL[ad];
  if (!k) throw new Error(`kardesKaynak: bilinmeyen kardeş ${ad}`);
  const env = k.kok.map(n => ortam[n]).find(Boolean);
  return {
    kok: env ? path.resolve(DEPO_KOKU, env) : path.resolve(DEPO_KOKU, '..', k.klasor),
    ref: ortam[k.ref] || VARSAYILAN_REF,
  };
}

module.exports = { kardesKaynak, VARSAYILAN_REF };

if (require.main === module) {
  const [ad, alan] = process.argv.slice(2);
  process.stdout.write(kardesKaynak(ad)[alan === 'ref' ? 'ref' : 'kok']);
}
