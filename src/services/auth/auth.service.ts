import {
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  getAuth,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { AppError, toAppError } from '../../utils/error';
import { ApiClient } from '../apiClient';
import { API_URL } from '@env';
import { exists } from 'i18next';

const apiClient = new ApiClient({
  baseURL: API_URL,
});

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

export const checkEmail = async (email: string) => {
  const { data, error } = await apiClient.post<{ exists: boolean }>(
    '/auth/check-email',
    { email },
  );
  if (error) {
    console.error(error);
    return { exists: undefined, error: toAppError(error) };
  }
  return { exists: data?.exists, error: undefined };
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

export const sendVerificationCode = async (email: string) => {
  console.log('URL ->', API_URL);
  console.debug('verification code gönderiliyor');
  const { error } = await apiClient.post('/auth/verifications', { email });
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
  return { error: undefined };
};

export const confirmation = async (
  email: string,
  code: string,
  type: 'signup' | 'reset-password',
): Promise<{ error?: AppError; resetToken?: string }> => {
  console.debug('confirmation ile otp kontrol ediliyor');
  const { data, error } = await apiClient.post<{ resetToken: string }>(
    '/auth/verifications/confirm',
    { email, code, type },
  );
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
  if (data?.resetToken) return { resetToken: data.resetToken };
  return { resetToken: undefined, error: undefined };
};

export const resetPassword = async (
  email: string,
  password: string,
  resetToken: string,
) => {
  console.debug('password resetleniyor');
  const { error } = await apiClient.post('/auth/reset-password', {
    email,
    resetToken,
    password,
  });
  if (error) {
    console.error('Kod gönderilirken hata', { error });
    return { error: toAppError(error) };
  }
  return { error: undefined };
};
