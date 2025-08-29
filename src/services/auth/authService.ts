import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { toAppError } from '../../utils/error';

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
