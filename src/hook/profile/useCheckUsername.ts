import { useMutation } from '@tanstack/react-query';
import { checkUsername } from '../../services/auth/auth.service';
import { AppError } from '../../utils/error';

type Response = { exists?: boolean; error?: AppError };

export const useCheckUsername = () => {
  return useMutation<Response, AppError, string>({
    mutationFn: async (username: string) => {
      const res = await checkUsername(username);
      if (res.error) {
        throw res.error;
      }
      return res;
    },
  });
};
