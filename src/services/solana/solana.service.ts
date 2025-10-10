import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { getIdToken } from '@react-native-firebase/auth';
import {
  CreateSolanaWalletChallengeRequest,
  CreateSolanaWalletChallengeResponse,
  LinkSolanaWalletRequest,
  LinkSolanaWalletResponse,
} from './solana.types';
import { toAppError } from '../../utils/error';
import { API_URL } from '@env';

const solanaClient = new ApiClient({
  baseURL: API_URL + '/wallets/solana',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export const createSolanaWalletChallenge = async (
  payload: CreateSolanaWalletChallengeRequest,
) => {
  try {
    const { data, error } =
      await solanaClient.post<CreateSolanaWalletChallengeResponse>(
        '/challenge',
        {
          publicKey: payload.publicKey,
        },
      );
    if (error) {
      throw error;
    }
    console.log('createSolanaWalletChallenge response', data);
    return { data };
  } catch (error) {
    console.error(error);
    throw toAppError(error);
  }
};

export const linkSolanaWallet = async (payload: LinkSolanaWalletRequest) => {
  try {
    const { data, error } = await solanaClient.post<LinkSolanaWalletResponse>(
      '/link',
      payload,
    );
    if (error) {
      throw error;
    }
    console.log('linkSolanaWallet response', data);
    return { data };
  } catch (error) {
    console.error(error);
    throw toAppError(error);
  }
};
