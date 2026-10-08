import { LeaderboardTitle } from './leaderboard.types';

/**
 * Tahta kümesinin TEK kaynağı (KARAR 73; Blok 42). Nöbet `tools/nobet/tahta_sekme.py`.
 *
 * Oyuncu sekmeleri iOS `LBModule.slug` sırasıdır: oyuncunun seçebildiği her tahta dolar.
 */
export const OYUNCU_TAHTALARI: LeaderboardTitle[] = ['lfa', 'market', 'streak', 'mindleague'];

/**
 * Admin ödül ekranlarının tahtaları = oyuncu tahtaları ∩ Server `fetchLeaderboardRankings`
 * switch'i. Orada olmayan tahta (`streak`, `mindleague` → `default: return []`) için tanımlanan
 * ödül kimseye ödenmez; Server ekleyince nöbet kırmızı verir ve buraya eklenir.
 */
export const ODUL_TAHTALARI: LeaderboardTitle[] = ['lfa', 'market'];
