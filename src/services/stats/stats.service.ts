import { API_URL } from '@env';

export interface UserCountResponse {
  count: number;
  limit: number;
  remaining: number;
  isEarlyBirdActive: boolean;
}

/**
 * Public endpoint - auth gerektirmez
 * GET /stats/user-count
 */
export const getUserCount = async (): Promise<UserCountResponse> => {
  try {
    const response = await fetch(`${API_URL}/stats/user-count`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user count');
    }

    const json = await response.json();
    return json.data;
  } catch (error) {
    console.warn('[StatsService] getUserCount error:', error);
    // Fallback values - UI'da hata olsa bile gösterilecek
    return {
      count: 0,
      limit: 10000,
      remaining: 10000,
      isEarlyBirdActive: true,
    };
  }
};
