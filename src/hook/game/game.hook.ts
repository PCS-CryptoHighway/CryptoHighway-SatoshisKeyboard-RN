import { useQuery } from '@tanstack/react-query';
import { IGame } from '../../services/game/game.types';
import { AppError } from '../../utils/error';
import { getGames } from '../../services/game/game.service';

export const useGames = () => {
  return useQuery<IGame[], AppError>({
    queryKey: ['games'],
    queryFn: getGames,
  });
};
