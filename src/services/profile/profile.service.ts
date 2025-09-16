import { getIdToken } from '@react-native-firebase/auth';
import { ApiClient, ApiResponse } from '../apiClient';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '@env';
import { ICreateProfile, IProfile } from './profile.types';
import { toAppError } from '../../utils/error';

console.log('API_URL -> ', API_URL);

const userClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export const getProfile = async (
  id: string,
): Promise<ApiResponse<IProfile | null>> => {
  try {
    const { data, error } = await userClient.get<IProfile>(`/users/${id}`);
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

export const createProfile = async (
  profile: ICreateProfile,
): Promise<ApiResponse<IProfile>> => {
  try {
    const { data, error } = await userClient.post<IProfile>('/users', profile);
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
