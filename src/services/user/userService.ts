import { getIdToken } from '@react-native-firebase/auth';
import { ApiClient } from '../apiClient';
import { useAuthStore } from '../../store/authStore';

export interface IUser {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
}

const userClient = new ApiClient({
  baseURL: 'http://192.168.1.167:3000/',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export const getCurrentUser = async () => {
  try {
    const { data, error } = await userClient.get<IUser>('users/me');
    if (error) console.error;
    return data;
  } catch (error) {
    console.error(error);
  }
};
