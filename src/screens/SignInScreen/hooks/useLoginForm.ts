import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthParamList } from '../../../navigations/types';
import {
  signInWithPassword,
  sendVerificationCode,
} from '../../../services/auth/auth.service';
import { useAuthStore } from '../../../store/authStore';
import { decideNextStep } from '../../../utils/handlers';
import { isEmailFormatValid } from '../../../utils/validation';

export interface LoginFormData {
  email: string;
  password: string;
}

const schema = yup.object().shape({
  email: yup
    .string()
    .required('validation.required_email')
    .trim()
    .test('email-format', 'validation.email', value =>
      isEmailFormatValid((value ?? '').trim()),
    ),
  password: yup.string().required('validation.required_password'),
});

export const useLoginForm = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthParamList, 'SignIn'>>();
  const setUser = useAuthStore(state => state.setUser);
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  const [secureText, setSecureText] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors: validationErrors },
    clearErrors,
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
  });

  const email = watch('email');
  const password = watch('password');
  const isFormFilled = (email ?? '').trim().length > 0 && (password ?? '').length > 0;

  const toggleSecure = useCallback(() => {
    setSecureText(prev => !prev);
  }, []);

  const clearFormError = useCallback(() => {
    setFormError(null);
    clearErrors();
  }, [clearErrors]);

  const onSubmit = useCallback(
    async (data: LoginFormData) => {
      setLoading(true);
      setFormError(null);
      try {
        const { user, error } = await signInWithPassword(
          data.email.trim(),
          data.password,
        );
        if (error) {
          setFormError(error.key);
          return;
        }
        if (!user) {
          setFormError('errors.auth.unknown');
          return;
        }
        setUser(user);
        const decision = await decideNextStep(user);
        switch (decision.step) {
          case 'VERIFY_EMAIL':
            await sendVerificationCode(data.email.trim());
            navigation.navigate('VerifyOtp', {
              transition: 'slide_from_right',
              identifier: data.email.trim(),
              type: 'signup',
            });
            return;
          case 'COMPLETE_PROFILE':
            navigation.navigate('Storyboard', {
              transition: 'slide_from_right',
            });
            return;
          case 'HOME':
            setAuthenticated(true);
            return;
          default:
            setFormError(decision.error?.key ?? 'errors.auth.unknown');
            return;
        }
      } catch (e) {
        console.error(e);
        setFormError('errors.auth.unknown');
      } finally {
        setLoading(false);
      }
    },
    [navigation, setUser, setAuthenticated],
  );

  return {
    control,
    handleSubmit,
    validationErrors,
    isFormFilled,
    secureText,
    toggleSecure,
    loading,
    formError,
    onSubmit,
    clearFormError,
  };
};
