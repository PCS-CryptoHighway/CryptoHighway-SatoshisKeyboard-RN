/**
 * Haptik (A-10) — iOS `hapticFeedback(style:)` karşılığı, tek yerde.
 * Kural iOS'unki: dokunuş `.light`, dünya değişimi `.medium`; fren yutunca
 * his YOK (Reader 2026-09-24). `uyari` = iOS `HapticManager.fire(.warning)`
 * (kapısı kapalı ray çipi, `SKRaySatiri.kapaliSoyle`).
 *
 * A-5: tek adaptöre (`fx.his`) devreder → iOS'taki gibi Ayarlar › "Haptic
 * Feedback" (`hapticEnabled`) kapalıyken kabuğun HİÇBİR haptiği tetiklenmez
 * (iOS `hapticFeedback` · `HapticManager.fire` · `SFXManager.haptic` aynı guard).
 *
 * Blok 79: argümansız çağrı iOS `hapticFeedback()` gibi `.light` (eskiden
 * `medium` basıyordu; üst çubuk 7 · alt navigatör · rehber 4 çağrı).
 */
import { fx, type HisTuru } from '../fx/fx';

/** Blok 84: iOS'un bütün türleri (açık `'medium'` çağrıları iOS'a tek tek eşlendi — `tools/nobet/his_rol.py`). */
export const his = (tur: HisTuru = 'light') => fx.his(tur);
