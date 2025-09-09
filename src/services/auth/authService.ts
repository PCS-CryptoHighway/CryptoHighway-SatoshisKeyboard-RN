import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { toAppError } from '../../utils/error';
import { ApiClient } from '../apiClient';
import { API_URL } from '@env';

export const signUpWithPassword = async (email: string, password: string) => {
  try {
    console.debug('Kullanıcı giriş yapıyor...', {
      email,
      password,
    });
    const { user } = await createUserWithEmailAndPassword(
      getAuth(),
      email,
      password,
    );
    console.debug('Kullanıcı giriş yapma tamamlandı'), { user };
    return { user, error: undefined };
  } catch (error) {
    console.error('Kullanıcı giriş yaparken hata', { error });
    return { user: undefined, error: toAppError(error) };
  }
};

export const signInWithPassword = async (email: string, password: string) => {
  try {
    console.debug('Kullanıcı kayıt yapıyor...', {
      email,
      password,
    });
    const { user } = await signInWithEmailAndPassword(
      getAuth(),
      email,
      password,
    );
    console.debug('Kullanıcı kayıt yapma tamamlandı'), { user };
    return { user, error: undefined };
  } catch (error) {
    console.error('Kullanıcı kayıt yaparken hata', { error });
    return { user: undefined, error: toAppError(error) };
  }
};

const apiClient = new ApiClient(API_URL);

export const sendVerificationCode = async (email: string) => {
  const { error } = await apiClient.post('/auth/verification', { email });
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
};

export const confirmation = async (
  email: string,
  code: string,
  type: 'signup' | 'email',
) => {
  const { data, error } = await apiClient.post<{ resetToken: string }>(
    '/auth/verification/confirm',
    { email, code, type },
  );
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
  if (data?.resetToken) return { resetToken: data.resetToken };
};

export const resetPassword = async (
  email: string,
  password: string,
  resetToken: string,
) => {
  const { error } = await apiClient.post('/auth/reset-password', {
    email,
    resetToken,
    password,
  });
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
};
