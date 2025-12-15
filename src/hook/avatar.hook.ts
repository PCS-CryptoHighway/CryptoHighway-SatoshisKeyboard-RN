import { useQuery } from '@tanstack/react-query';
import { getAvatars } from '../services/avatar/avatar.service';
import { AvatarKind } from '../services/avatar/avatar.types';

export const useAvatar = (kind: AvatarKind) => {
  return useQuery({
    queryKey: ['avatars', kind],
    queryFn: () => getAvatars(kind),
  });
};
