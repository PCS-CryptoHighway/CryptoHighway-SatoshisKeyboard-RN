import { apiClient } from '../../apiClient';
import {
  AdminCampaignRun,
  AdminNotificationCampaign,
  AdminNotificationDelivery,
  AdminNotificationTemplate,
  AdminTemplateVariant,
  CreateCampaignRequest,
  CreateTemplateRequest,
  CreateVariantRequest,
  PaginatedResponse,
  UpdateCampaignRequest,
} from './notificationManagement.types';

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

// ── Campaigns ──

export const getCampaigns = async () => {
  const response = await apiClient.get<PaginatedResponse<AdminNotificationCampaign>>(
    '/notifications/campaigns',
    { params: { limit: 100 } },
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Campaigns could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (result?.data ?? result ?? []) as AdminNotificationCampaign[];
};

export const getCampaignById = async (id: string) => {
  const response = await apiClient.get<AdminNotificationCampaign>(
    `/notifications/campaigns/${id}`,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Campaign could not be loaded.', response.error),
    );
  }

  return response.data;
};

export const createCampaign = async (payload: CreateCampaignRequest) => {
  const response = await apiClient.post<AdminNotificationCampaign>(
    '/notifications/campaigns',
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Campaign could not be created.', response.error),
    );
  }

  return response.data;
};

export const updateCampaign = async (id: string, payload: UpdateCampaignRequest) => {
  const response = await apiClient.put<AdminNotificationCampaign>(
    `/notifications/campaigns/${id}`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Campaign could not be updated.', response.error),
    );
  }

  return response.data;
};

export const executeCampaign = async (id: string) => {
  const response = await apiClient.post<{ message: string }>(
    `/notifications/campaigns/${id}/execute`,
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Campaign could not be executed.', response.error),
    );
  }

  return response.data;
};

export const getCampaignRuns = async () => {
  const response = await apiClient.get<PaginatedResponse<AdminCampaignRun>>(
    '/notifications/campaigns/runs',
    { params: { limit: 100 } },
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Campaign runs could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (result?.data ?? result ?? []) as AdminCampaignRun[];
};

// ── Templates ──

export const getTemplates = async () => {
  const response = await apiClient.get<PaginatedResponse<AdminNotificationTemplate>>(
    '/notifications/templates',
    { params: { limit: 100 } },
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Templates could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (result?.data ?? result ?? []) as AdminNotificationTemplate[];
};

export const getTemplateById = async (id: string) => {
  const response = await apiClient.get<AdminNotificationTemplate>(
    `/notifications/templates/${id}`,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Template could not be loaded.', response.error),
    );
  }

  return response.data;
};

export const createTemplate = async (payload: CreateTemplateRequest) => {
  const response = await apiClient.post<AdminNotificationTemplate>(
    '/notifications/templates',
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Template could not be created.', response.error),
    );
  }

  return response.data;
};

export const getTemplateVariants = async (templateId: string) => {
  const response = await apiClient.get<PaginatedResponse<AdminTemplateVariant>>(
    `/notifications/templates/${templateId}/variants`,
    { params: { limit: 100 } },
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Variants could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (result?.data ?? result ?? []) as AdminTemplateVariant[];
};

export const createTemplateVariant = async (
  templateId: string,
  payload: CreateVariantRequest,
) => {
  const response = await apiClient.post<AdminTemplateVariant>(
    `/notifications/templates/${templateId}/variants`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Variant could not be created.', response.error),
    );
  }

  return response.data;
};

// ── Deliveries ──

export const getDeliveries = async () => {
  const response = await apiClient.get<PaginatedResponse<AdminNotificationDelivery>>(
    '/notifications/deliveries',
    { params: { limit: 100 } },
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('Deliveries could not be loaded.', response.error),
    );
  }

  const result = response.data as any;
  return (result?.data ?? result ?? []) as AdminNotificationDelivery[];
};
