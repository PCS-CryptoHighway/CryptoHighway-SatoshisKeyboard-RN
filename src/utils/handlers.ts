import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { getProfile } from '../services/profile/profile.service';
import { IProfile } from '../services/profile/profile.types';
import { AppError } from './error';

type NextStep = 'HOME' | 'VERIFY_EMAIL' | 'COMPLETE_PROFILE' | 'ERROR';

export async function decideNextStep(
  user: FirebaseAuthTypes.User,
): Promise<{ step: NextStep; profile?: IProfile | null; error?: AppError }> {
  // if (!user.emailVerified) {
  //   console.log('decideNextStep -> ', { step: 'VERIFY_EMAIL' });
  //   return { step: 'VERIFY_EMAIL' };
  // }

  const { data: profile, error } = await getProfile(user.uid);

  if (error) {
    console.log('decideNextStep -> ', { step: 'ERROR', error });
    return { step: 'ERROR', error };
  }

  if (!profile) {
    console.log('decideNextStep -> ', {
      step: 'COMPLETE_PROFILE',
      profile: null,
    });
    return { step: 'COMPLETE_PROFILE', profile: null };
  }

  console.log('decideNextStep -> ', { step: 'HOME', profile });
  return { step: 'HOME', profile };
}
