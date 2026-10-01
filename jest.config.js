// Jest (A-0, 2026-09-28). Önceki hâli yalnız `preset` taşıyordu ve tek test
// `react-native-url-polyfill`in ESM dosyasında düşüyordu: 0 test koşuyordu.
// Yerel modül sahteleri `tools/jest/setup.js`de; test dosyalarına dokunulmaz.
module.exports = {
  preset: 'react-native',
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
