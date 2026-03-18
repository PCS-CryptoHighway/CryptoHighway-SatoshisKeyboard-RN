import { apiClient } from '../../apiClient';
import {
  AdminRewardConfig,
  AdminRewardDistribution,
  CreateRewardConfigRequest,
  ManualDistributionRequest,
  UpdateRewardConfigRequest,
} from './leaderboardManagement.types';

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

// ── Reward Configs ──

export const getRewardConfigs = async () => {
  const response = await apiClient.get<AdminRewardConfig[]>(
    '/leaderboards/rewards/configs',
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Reward configs could not be loaded.', response.error),
    );
  }

  return response.data ?? [];
};

export const createRewardConfig = async (payload: CreateRewardConfigRequest) => {
  const response = await apiClient.post<AdminRewardConfig>(
    '/leaderboards/rewards/config',
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Reward config could not be created.', response.error),
    );
  }

  return response.data;
};

export const updateRewardConfig = async (
  id: string,
  payload: UpdateRewardConfigRequest,
) => {
  const response = await apiClient.put<AdminRewardConfig>(
    `/leaderboards/rewards/config/${id}`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Reward config could not be updated.', response.error),
    );
  }

  return response.data;
};

// ── Distributions ──

export const getDistributions = async () => {
  const response = await apiClient.get<AdminRewardDistribution[]>(
    '/leaderboards/rewards/distributions',
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Distributions could not be loaded.', response.error),
    );
  }

  return response.data ?? [];
};

export const triggerManualDistribution = async (payload: ManualDistributionRequest) => {
  const response = await apiClient.post<{ status: string; distributedCount?: number }>(
    '/leaderboards/rewards/distribute-manual',
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Manual distribution failed.', response.error),
    );
  }

  return response.data;
};
