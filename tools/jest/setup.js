/* eslint-env jest */
// Jest yerel modül sahteleri (A-0). Önce paketlerin KENDİ sahteleri kullanılır;
// paket sahte taşımıyorsa en dar el yazımı sahte buraya eklenir.
// Bu dosya ürün davranışı taklit etmez: yalnız yerel köprü (native bridge)
// olmadan JS ağacının kurulabilmesini sağlar.

require('react-native-gesture-handler/jestSetup');

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('react-native-device-info', () =>
  require('react-native-device-info/jest/react-native-device-info-mock'),
);
// Reanimated 4: worklet çalışma zamanı önce sahtelenir, yoksa yerel parça arar.
jest.mock('react-native-worklets', () =>
  require('react-native-worklets/lib/module/mock'),
);
// A-10 (2026-09-28): resmi sahtede `makeMutable` kimlik fonksiyonu (sayı döner);
// paylaşılan değer `.value` ister. Sahte ölçülerek düzeltildi, gerçek API ile aynı biçim.
jest.mock('react-native-reanimated', () => ({
  ...require('react-native-reanimated/mock'),
  makeMutable: v => ({ value: v }),
}));
// A-10: `react-freeze` (bottom-tabs `freezeOnBlur`) react-test-renderer'da
// hiç çözülmeyen Suspense'e girer — dört sekme açılınca bellek taşıyor
// (ölçüldü: 3 sekme 0,9 sn · 4 sekme >70 sn / 3 GB). Test ağacında donma yok.
jest.mock('react-freeze', () => ({ Freeze: ({ children }) => children }));

// Firebase: yerel modül (RNFBAppModule) testte yok. Oturum AÇIK DEĞİL
// durumunu verir: `currentUser` null, dinleyiciler abonelikten çıkış döner,
// hiçbir çağrı kullanıcı uydurmaz.
jest.mock('@react-native-firebase/auth', () => {
  const auth = { currentUser: null };
  const unsubscribe = () => jest.fn();
  const mod = {
    __esModule: true,
    getAuth: jest.fn(() => auth),
    onAuthStateChanged: jest.fn(unsubscribe),
    onIdTokenChanged: jest.fn(unsubscribe),
    getIdToken: jest.fn(async () => null),
    signOut: jest.fn(async () => undefined),
    deleteUser: jest.fn(async () => undefined),
    signInWithCredential: jest.fn(async () => undefined),
    signInWithEmailAndPassword: jest.fn(async () => undefined),
    createUserWithEmailAndPassword: jest.fn(async () => undefined),
    updatePassword: jest.fn(async () => undefined),
    GoogleAuthProvider: { credential: jest.fn() },
    EmailAuthProvider: { credential: jest.fn() },
  };
  mod.default = Object.assign(() => auth, mod);
  return mod;
});
jest.mock('@react-native-firebase/messaging', () => {
  const messaging = {};
  const mod = {
    __esModule: true,
    getMessaging: jest.fn(() => messaging),
    getToken: jest.fn(async () => null),
    onTokenRefresh: jest.fn(() => jest.fn()),
    setBackgroundMessageHandler: jest.fn(),
    onMessage: jest.fn(() => jest.fn()),
    requestPermission: jest.fn(async () => 0),
  };
  mod.default = Object.assign(() => messaging, mod);
  return mod;
});
jest.mock('@react-native-firebase/app', () => ({
  __esModule: true,
  getApp: jest.fn(() => ({})),
  default: jest.fn(() => ({})),
}));
jest.mock('@react-native-firebase/storage', () => ({
  __esModule: true,
  getStorage: jest.fn(() => ({})),
  ref: jest.fn(),
  default: jest.fn(() => ({})),
}));

// Google Sign-In paketinin kendi sahtesi.
// Paket `exports` alanı bu yolu açmıyor; dosya yoluyla yüklenir.
require(require('path').join(
  __dirname,
  '../../node_modules/@react-native-google-signin/google-signin/jest/build/jest/setup.js',
));

jest.mock('react-native-localize', () => require('react-native-localize/mock'));
// Blok 121 — yerel bildirim kütüphanesinin kendi sahtesi (README: `react-native-notify-kit/jest-mock`).
jest.mock('react-native-notify-kit', () => require('react-native-notify-kit/jest-mock'));
// Paket sahtesi `__esModule` taşımıyor; varsayılan içe aktarma nesne olurdu.
jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  ...require('@gorhom/bottom-sheet/mock'),
}));

// Paket sahtesi olmayan yerel modüller: en dar yüzey, hiçbiri başarı
// uydurmaz (satın alma bağlı değil, reklam yüklenmez).
jest.mock('react-native-haptic-feedback', () => ({
  __esModule: true,
  default: { trigger: jest.fn() },
  trigger: jest.fn(),
}));
jest.mock('react-native-restart', () => ({
  __esModule: true,
  default: { restart: jest.fn(), Restart: jest.fn() },
}));
jest.mock('react-native-iap', () => ({
  __esModule: true,
  useIAP: jest.fn(() => ({
    connected: false,
    products: [],
    subscriptions: [],
    availablePurchases: [],
    fetchProducts: jest.fn(async () => undefined),
    requestPurchase: jest.fn(async () => undefined),
    finishTransaction: jest.fn(async () => undefined),
    getAvailablePurchases: jest.fn(async () => undefined),
  })),
  initConnection: jest.fn(async () => false),
  endConnection: jest.fn(async () => undefined),
  getAvailablePurchases: jest.fn(async () => []),
  // PLAY-PARA (2026-10-01): tek dinleyici (`odemeMerkezi`) yerel olayı doğrudan
  // dinler; sahte hiçbir olay yaymaz, hiçbir işlemi bitmiş saymaz.
  purchaseUpdatedListener: jest.fn(() => ({ remove: jest.fn() })),
  purchaseErrorListener: jest.fn(() => ({ remove: jest.fn() })),
  finishTransaction: jest.fn(async () => undefined),
}));
jest.mock('react-native-google-mobile-ads', () => ({
  __esModule: true,
  RewardedAd: {
    createForAdRequest: jest.fn(() => ({
      addAdEventListener: jest.fn(() => jest.fn()),
      load: jest.fn(),
      show: jest.fn(async () => undefined),
      loaded: false,
    })),
  },
  RewardedAdEventType: { LOADED: 'loaded', EARNED_REWARD: 'earned_reward' },
  AdEventType: { LOADED: 'loaded', ERROR: 'error', CLOSED: 'closed' },
  TestIds: { REWARDED: 'test-rewarded' },
  default: jest.fn(() => ({ initialize: jest.fn(async () => []) })),
}));

// Yerel görünüm bileşenleri: aynı adla boş ana-bilgisayar öğesi çizer.
const mockHostView = name => {
  const ReactLocal = require('react');
  const C = ReactLocal.forwardRef((props, ref) =>
    ReactLocal.createElement(name, { ...props, ref }),
  );
  C.displayName = name;
  return C;
};
jest.mock('react-native-webview', () => {
  const WebView = mockHostView('WebView');
  return { __esModule: true, WebView, default: WebView };
});
jest.mock('react-native-video', () => {
  const Video = mockHostView('Video');
  return { __esModule: true, default: Video };
});
jest.mock('@react-native-community/blur', () => ({
  __esModule: true,
  BlurView: mockHostView('BlurView'),
  BlurTarget: mockHostView('BlurTarget'),
}));
jest.mock('@d11/react-native-fast-image', () => {
  const FastImage = mockHostView('FastImage');
  FastImage.resizeMode = {
    contain: 'contain',
    cover: 'cover',
    stretch: 'stretch',
    center: 'center',
  };
  FastImage.priority = { low: 'low', normal: 'normal', high: 'high' };
  FastImage.preload = jest.fn();
  return { __esModule: true, default: FastImage };
});

// RN çekirdek bileşenleri tembel getter'la yüklenir: ilk ERİŞİM, o dosyanın ilk
// testinin içinde ~190 modülü Babel'den geçirir. Yük altında (load ~500, soğuk
// önbellek) bu ilk testin 5 sn sınırını aştı, ardından o dosyanın kalan testleri
// zincirleme düştü (ölçüldü: ayarlar/ekranlar ilk çizim 4652 ms → 204 ms ·
// bildirimKoruma S01 9535 ms · sefer/ekran ilk test 10346 ms; zamanlayıcı
// adımları < 50 ms). Getter'lar burada — test sınırı dışında — açılır.
// Liste: ürün kodunun react-native'den aldığı bileşenler (kullanım sırasıyla) +
// navigasyon yığınının ilk çizimde eriştikleri (sefer/ekran ölçümü: BackHandler ·
// useAnimatedValue · Animated.View · Easing.bezier; renderer RendererProxy içinde
// tembel, getter açmaz → `findNodeHandle(null)` çağrısı ReactNativeRenderer-dev'i,
// RN'in en büyük dosyasını açar).
{
  const RN = require('react-native');
  const getterlar = [
    'View', 'Text', 'Pressable', 'ScrollView', 'ActivityIndicator', 'Image',
    'TouchableOpacity', 'FlatList', 'TextInput', 'RefreshControl', 'Modal',
    'KeyboardAvoidingView', 'Animated', 'Switch', 'StatusBar', 'SectionList',
    'TouchableWithoutFeedback', 'BackHandler', 'useAnimatedValue', 'Easing',
  ];
  const eksik = getterlar.filter(ad => !RN[ad]);
  if (!RN.Animated.View) eksik.push('Animated.View');
  if (eksik.length) throw new Error(`react-native getter'ı yüklenemedi: ${eksik.join(', ')}`);
  RN.Easing.bezier(0, 0, 1, 1);
  RN.findNodeHandle(null);
}
