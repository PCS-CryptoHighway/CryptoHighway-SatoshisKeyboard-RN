/**
 * iOS sohbet ekranlarının TEMAYA BAĞLI OLMAYAN iki rengi (A-14).
 *
 * iOS bunları asset kataloğundan çizer — her temada aynı:
 *   `colorPrimary2` → gönder tuşu, moderasyon sonucu, RAPORLA, okunmamış rozeti
 *   `colorError`    → gönderim reddi satırı
 * Değerler üreticiden (`sozlesme/ios-sosyal.json`, iOS `Assets.xcassets`),
 * elle yazılmaz. Geri kalan her renk SK temasından (`useTema().renk`).
 */
import iosTablosu from './sozlesme/ios-sosyal.json';

export const SOSYAL_RENK = {
  primary2: `#${iosTablosu.renk.colorPrimary2}`,
  hata: `#${iosTablosu.renk.colorError}`,
} as const;
