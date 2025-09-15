import { getIdToken } from '@react-native-firebase/auth';
import { ApiClient, ApiResponse } from '../apiClient';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '@env';
import { ICreateProfile, IProfile } from './profile.types';
import { toAppError } from '../../utils/error';

console.log(API_URL);

const userClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export const getCurrentUser = async (id: string) => {
  try {
    const { data, error } = await userClient.get<IProfile>(`/users/${id}`);
    if (error) console.error;
    return data;
  } catch (error) {
    console.error(error);
  }
};

export const createProfile = async (
  profile: ICreateProfile,
): Promise<ApiResponse> => {
  try {
    const { data, error } = await userClient.post<IProfile>('/users', profile);
    if (error) {
      console.error(error);
      return { data: undefined, error: toAppError(error) };
    }
    return { data, error: undefined };
  } catch (error) {
    console.error(error);
    return { data: undefined, error: toAppError(error) };
  }
};
