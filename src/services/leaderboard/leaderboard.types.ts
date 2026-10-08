// iOS `LBModule.slug` aynası (KARAR 73): oyuncunun seçebildiği her tahta dolar.
// Sunucunun kasıtlı boş stub'ları (`OLU_TAHTA_SLUGLARI`) burada yok; nöbet
// `tools/nobet/tahta_sekme.py`.
export type LeaderboardTitle = 'lfa' | 'market' | 'streak' | 'mindleague';

export type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';

export interface LeaderboardEntry {
  id: string;
  name: string | null;
  username: string;
  avatarUrl: string | null;
  score: string; // LFA için bu combo değeri
}

// LFA için score = combo, mr artık kullanılmıyor
export interface LFALeaderboardEntry extends LeaderboardEntry {
  // score zaten combo değerini tutuyor, ek field gerekmiyor
}
