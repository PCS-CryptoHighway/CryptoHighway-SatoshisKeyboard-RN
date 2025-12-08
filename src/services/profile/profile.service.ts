import { apiClient } from '../apiClient';
import { ICreateProfile, IProfile, IWallet } from './profile.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Profile');

export const getProfile = async (id: string) => {
  try {
    const { data, error } = await apiClient.get<IProfile>(`/users/${id}`);
    logger.info('getProfile response', {
      id,
      hasData: Boolean(data),
      hasError: Boolean(error),
    });
    if (error) {
      logger.info('getProfile error details', error);
      // 404: Kullanıcı bulunamadı
      // 403 + INVALID_CREDENTIAL: Kullanıcı backend'de henüz oluşturulmamış (Google sign-in sonrası)
      const isNotFound = error?.status === 404;
      const isNewUser =
        error?.status === 403 &&
        (error?.code === 'INVALID_CREDENTIAL' ||
          error?.code === 'INVALID_CREDENTİAL'); // Backend Türkçe karakter dönüyor
      if (isNotFound || isNewUser) {
        logger.warn('getProfile - profile not found or new user', {
          id,
          status: error?.status,
          code: error?.code,
        });
        return { data: null, error: undefined };
      }
      return { data: undefined, error: toAppError(error) };
    }
    logger.info('getProfile success', { id });
    return { data: data!, error: undefined };
  } catch (error: any) {
    logger.error('getProfile exception', error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const createProfile = async (profile: ICreateProfile) => {
  try {
    const { data, error } = await apiClient.post<IProfile>('/users', profile);
    if (error) {
      logger.error('createProfile error', error);
      return { data: undefined, error: toAppError(error) };
    }
    logger.info('createProfile success', { id: data?.id });
    return { data: data!, error: undefined };
  } catch (error) {
    logger.error('createProfile exception', error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const getWallet = async (id: string) => {
  try {
    const { data, error } = await apiClient.get<IWallet>(`/users/${id}/wallet`);
    if (error) {
      throw error;
    }
    logger.info('getWallet success', {
      id,
      usdBalance: data?.usdBalance ?? null,
      goldBalance: data?.goldBalance ?? null,
      hasSolanaWallet: Boolean(data?.solanaPublicKey),
    });
    return data;
  } catch (error) {
    logger.error('getWallet error', error);
    throw toAppError(error);
  }
};

export const deleteAccount = async (id: string) => {
  try {
    const { error } = await apiClient.delete<void>(`/users/${id}`);
    if (error) {
      throw error;
    }
    logger.info('deleteAccount success', { id });
    return;
  } catch (error) {
    logger.error('deleteAccount error', error);
    throw toAppError(error);
  }
};
