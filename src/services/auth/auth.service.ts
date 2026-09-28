import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  updatePassword,
} from '@react-native-firebase/auth';
import { AppError, toAppError } from '../../utils/error';
import { ApiClient, apiClient as globalApiClient } from '../apiClient';
import { API_URL } from '@env';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
console.log('API_URL -> ', API_URL);

const apiClient = new ApiClient({
  baseURL: API_URL,
});

export const signUpWithPassword = async (email: string, password: string) => {
  try {
    console.debug('Kullanıcı giriş yapıyor...', {
      email,
    });
    const { user } = await createUserWithEmailAndPassword(
      getAuth(),
      email,
      password,
    );
    console.debug('Kullanıcı giriş yapma tamamlandı', { user });
    return { user, error: undefined };
  } catch (error) {
    console.error('Kullanıcı giriş yaparken hata', { error });
    return { user: undefined, error: toAppError(error) };
  }
};

export const changePassword = async (newPassword: string) => {
  try {
    const user = getAuth().currentUser;
    if (!user) {
      throw new Error('Kullanıcı bulunamadı');
    }
    await updatePassword(user, newPassword);
  } catch (error) {
    console.error('Şifre değiştirirken hata', { error });
    throw toAppError(error);
  }
};

export const checkEmail = async (email: string) => {
  const { data, error } = await apiClient.post<{ exists: boolean }>(
    '/auth/check-email',
    { email },
  );
  if (error) {
    // check-email 4xx beklenebilir; error status 5xx ise console.error, 4xx ise warn
    if (!error.status || error.status >= 500) {
      console.error('checkEmail failed', { error });
    } else {
      console.warn('checkEmail failed (client)', { error });
    }
    return { exists: undefined, error: toAppError(error) };
  }
  return { exists: data?.exists, error: undefined };
};

export const checkUsername = async (username: string) => {
  const { data, error } = await apiClient.post<{ exists: boolean }>(
    '/auth/check-username',
    { username },
  );

  if (error) {
    if (!error.status || error.status >= 500) {
      console.error('checkUsername failed', { error });
    } else {
      console.warn('checkUsername failed (client)', { error });
    }
    return { exists: undefined, error: toAppError(error) };
  }

  const exists =
    (data as any)?.exists ??
    (typeof (data as any) === 'boolean' ? (data as any) : undefined);

  return { exists, error: undefined };
};

export const checkUserExistence = async (email: string) => {
  const { data, error } = await apiClient.post<{ exists: boolean }>(
    '/auth/check-user-existence',
    { email },
  );

  if (error) {
    if (!error.status || error.status >= 500) {
      console.error('checkUserExistence failed', { error });
    } else {
      console.warn('checkUserExistence failed (client)', { error });
    }
    return { exists: undefined, error: toAppError(error) };
  }

  const exists =
    (data as any)?.exists ??
    (typeof (data as any) === 'boolean' ? (data as any) : undefined);

  return { exists, error: undefined };
};

export const signInWithPassword = async (email: string, password: string) => {
  try {
    console.debug('Kullanıcı kayıt yapıyor...', {
      email,
    });
    const { user } = await signInWithEmailAndPassword(
      getAuth(),
      email,
      password,
    );
    console.debug('Kullanıcı kayıt yapma tamamlandı', { user });
    return { user, error: undefined };
  } catch (error) {
    console.error('Kullanıcı kayıt yaparken hata', { error });
    return { user: undefined, error: toAppError(error) };
  }
};

export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    await GoogleSignin.signOut();
    const { data, type } = await GoogleSignin.signIn();
    if (type === 'cancelled') {
      const error = {
        code: 'auth/no-id-token',
        message: 'google id token error',
        key: 'errors.auth.google',
      };
      return { error: toAppError(error) };
    }
    const credential = GoogleAuthProvider.credential(data.idToken);
    const { user } = await signInWithCredential(getAuth(), credential);

    console.debug('Google ile giriş tamamlandı.', {
      uid: user.uid,
      email: user.email,
    });

    return { user };
  } catch (error) {
    console.error('Google signin failed', error);
    return { error: toAppError(error) };
  }
};

/**
 * Sign in with Apple — Android (A-3 · plan B3).
 *
 * Android'de yerel Apple SDK'sı yok; Firebase'in OAuth akışı kullanılır
 * (`OAuthProvider('apple.com')` → yerel `signInWithProvider`, tarayıcı
 * sekmesi). Bu akış Firebase konsolunda Apple sağlayıcısına bir **Services
 * ID** tanımlanmasını ister — o adım Reader'dadır ve istemcide gizli değer
 * YOKTUR. Tanımlanmadan çağrılırsa Firebase `auth/operation-not-allowed`
 * döner; bu yüzden düğme `SK_APPLE_OAUTH_ENABLED` bayrağı ardında kapalı
 * doğar (`hook/useAuthApple.ts`).
 */
export const signInWithApple = async () => {
  try {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    const { user } = await signInWithPopup(getAuth(), provider);
    console.debug('Apple ile giriş tamamlandı.', { uid: user.uid });
    return { user };
  } catch (error) {
    console.error('Apple signin failed', error);
    return { error: toAppError(error) };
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

export const preVerifyEmail = async (
  email: string,
  code: string,
): Promise<{ error?: AppError }> => {
  console.debug('preVerifyEmail - pre-verify otp kontrol ediliyor');
  const { error } = await apiClient.post('/auth/verifications/confirm', {
    email,
    code,
    type: 'pre-verify',
  });
  if (error) {
    console.error('preVerifyEmail hata', { error });
    return { error: toAppError(error) };
  }
  return { error: undefined };
};

export const createUserProfile = async (data: {
  name: string;
  username: string;
  avatarUrl?: string;
  platform: 'IOS' | 'ANDROID' | 'WEB';
}) => {
  /* console.log('createUserProfile gönderilen data:', data); */
  const payload = {
    ...data,
    avatar: data.avatarUrl,
  };
  const { data: profile, error } = await globalApiClient.post(
    '/users',
    payload,
  );
  if (error) {
    console.error('createUserProfile hata', { error });
    return { profile: undefined, error: toAppError(error) };
  }
  return { profile, error: undefined };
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
    resetToken,
    password,
    email,
  });
  if (error) {
    console.error('şifre yenilenirken hata', { error });
    return { error: toAppError(error) };
  }
  return { error: undefined };
};
