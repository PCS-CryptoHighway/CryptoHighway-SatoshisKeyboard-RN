import { apiClient } from '../../apiClient';
import {
  AdminRewardCampaign,
  CreateRewardCampaignRequest,
  UpdateRewardCampaignRequest,
} from './rewardCampaignManagement.types';

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

export const getRewardCampaigns = async () => {
  const response = await apiClient.get<AdminRewardCampaign[]>(
    '/rewards/campaigns',
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Reward campaigns could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (Array.isArray(result) ? result : result?.data ?? []) as AdminRewardCampaign[];
};

export const getRewardCampaignById = async (id: string) => {
  const response = await apiClient.get<AdminRewardCampaign>(
    `/rewards/campaigns/${id}`,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Reward campaign could not be loaded.', response.error),
    );
  }

  return response.data;
};

export const createRewardCampaign = async (payload: CreateRewardCampaignRequest) => {
  const response = await apiClient.post<AdminRewardCampaign>(
    '/rewards/campaigns',
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Reward campaign could not be created.', response.error),
    );
  }

  return response.data;
};

export const updateRewardCampaign = async (
  id: string,
  payload: UpdateRewardCampaignRequest,
) => {
  const response = await apiClient.put<AdminRewardCampaign>(
    `/rewards/campaigns/${id}`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Reward campaign could not be updated.', response.error),
    );
  }

  return response.data;
};
