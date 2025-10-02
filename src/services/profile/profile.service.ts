import { apiClient } from '../apiClient';
import { ICreateProfile, IProfile, IWallet } from './profile.types';
import { toAppError } from '../../utils/error';

export const getProfile = async (id: string) => {
  try {
    const { data, error } = await apiClient.get<IProfile>(`/users/${id}`);
    console.log('getProfile -> ', { data, error });
    if (error) {
      console.error(error);
      if (error?.status === 404) {
        console.error(error);
        return { data: null, error: undefined };
      }
      return { data: undefined, error: toAppError(error) };
    }
    console.debug('Profil getiriliyor -> ', data);
    return { data: data!, error: undefined };
  } catch (error: any) {
    console.error(error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const createProfile = async (profile: ICreateProfile) => {
  try {
    const { data, error } = await apiClient.post<IProfile>('/users', profile);
    if (error) {
      console.error(error);
      return { data: undefined, error: toAppError(error) };
    }
    return { data: data!, error: undefined };
  } catch (error) {
    console.error(error);
    return { data: undefined, error: toAppError(error) };
  }
};

export const getWallet = async (id: string) => {
  try {
    const { data, error } = await apiClient.get<IWallet>(`/users/${id}/wallet`);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error(error);
    throw toAppError(error);
  }
};
