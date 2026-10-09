// Jest (A-0, 2026-09-28). Önceki hâli yalnız `preset` taşıyordu ve tek test
// `react-native-url-polyfill`in ESM dosyasında düşüyordu: 0 test koşuyordu.
// Yerel modül sahteleri `tools/jest/setup.js`de; test dosyalarına dokunulmaz.
const { createHash } = require('crypto');
const os = require('os');
const path = require('path');

// ÖNBELLEK ENV'E BAĞLI (Blok 158, 2026-10-09 ölçümü): `react-native-dotenv` (babel.config.js)
// `process.env.X` ifadesini dönüşüm ANINDA değerle değiştirir; jest dönüşüm önbelleği env'i
// anahtar saymaz → `SK_SERVER_DIR`/`SK_IOS_*` değişince eski kardeş deponun sonucu döner
// (RN-activity-2'de Server-136 env'iyle koşu "Server 8ec9b5c8" bastı). Kodun okuduğu env'in
// hepsi `SK_*` (ölçüldü); önbellek klasörü onların özetiyle ayrılır — önbellekli yeşil, başka
// env'in yeşili olamaz. Kilit: `tools/jest/__tests__/onbellekEnv.test.ts`.
const SK_ENV_OZETI = createHash('sha256')
  .update(JSON.stringify(Object.keys(process.env).filter(k => k.startsWith('SK_')).sort().map(k => [k, process.env[k]])))
  .digest('hex')
  .slice(0, 12);

module.exports = {
  preset: 'react-native',
  cacheDirectory: path.join(os.tmpdir(), `jest-sk-rn-${SK_ENV_OZETI}`),
  setupFiles: ['<rootDir>/tools/jest/setup.js'],
  // RN ekosistemi paketleri derlenmemiş ESM/Flow yayımlar; Babel'den geçmeleri
  // gerekir. Liste dar tutulur: yeni bir paket düşerse buraya ADIYLA eklenir.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-native-firebase|@react-native-google-signin|@react-native-async-storage|@react-native-masked-view|@react-navigation|@gorhom|@d11|@hookform|@tanstack|react-native-.*|nitro-.*|zustand|i18next|react-i18next)/)',
  ],
  moduleNameMapper: {
    '\\.svg$': '<rootDir>/tools/jest/svg-stub.js',
  },
  testPathIgnorePatterns: ['/node_modules/', '/Arsiv/'],
  // Kardeş depo (../Server · ../IOS) yoksa onu okuyan testler ⚪ ÖLÇÜLEMEDİ adıyla
  // atlanır; raporcu bunları özetin altına ayrı sayar (tools/jest/olculemedi.js).
  reporters: ['default', '<rootDir>/tools/jest/olculemediRaporcusu.js'],
};
