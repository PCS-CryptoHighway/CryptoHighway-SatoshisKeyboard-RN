import 'react-i18next';
import tr from './locales/tr.json';

// `tr.json`’ı kaynak kabul ediyoruz, çünkü tüm diller aynı key yapısını paylaşıyor
declare module 'react-i18next' {
  interface CustomTypeOptions {
    // default namespace (sen resources'ta "translation" kullandın)
    defaultNS: 'translation';
    // tüm keylerin tipi JSON’daki ile aynı olsun
    resources: {
      translation: typeof tr;
    };
  }
}
