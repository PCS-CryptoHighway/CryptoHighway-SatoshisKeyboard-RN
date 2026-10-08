/**
 * Haptik (A-10) — iOS `hapticFeedback(style:)` karşılığı, tek yerde.
 * Kural iOS'unki: dokunuş `.light`, dünya değişimi `.medium`; fren yutunca
 * his YOK (Reader 2026-09-24). `uyari` = iOS `HapticManager.fire(.warning)`
 * (kapısı kapalı ray çipi, `SKRaySatiri.kapaliSoyle`).
 *
 * A-5: tek adaptöre (`fx.his`) devreder → iOS'taki gibi Ayarlar › "Haptic
 * Feedback" (`hapticEnabled`) kapalıyken kabuğun HİÇBİR haptiği tetiklenmez
 * (iOS `hapticFeedback` · `HapticManager.fire` · `SFXManager.haptic` aynı guard).
 */
import { fx } from '../fx/fx';

export const his = (tur: 'light' | 'medium' | 'uyari' = 'medium') => fx.his(tur);
