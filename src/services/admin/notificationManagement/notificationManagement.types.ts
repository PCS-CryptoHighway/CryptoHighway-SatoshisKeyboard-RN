export type NotificationTopic =
  | 'SYSTEM'
  | 'MARKETPLACE'
  | 'TRADE'
  | 'MARKETING'
  | 'SOCIAL'
  | 'FRIEND_ADDED';

export type CampaignType = 'ONE_OFF' | 'RECURRING';

export type CampaignStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'RUNNING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type DeliveryStatus =
  | 'QUEUED'
  | 'SENDING'
  | 'SENT'
  | 'DELIVERED'
  | 'FAILED'
  | 'DEFERRED';

export type AdminNotificationCampaign = {
  id: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  scheduledAt: string | null;
  cron: string | null;
  tz: string;
  audienceFilter: Record<string, unknown> | null;
  includeTopics: NotificationTopic[];
  excludeTopics: NotificationTopic[];
  templateId: string | null;
  titleOverride: string | null;
  bodyOverride: string | null;
  data: Record<string, unknown> | null;
  deepLink: string | null;
  imageUrl: string | null;
  sound: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  lastError: string | null;
};

export type AdminCampaignRun = {
  id: string;
  campaignId: string;
  plannedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  status: CampaignStatus;
  targetCount: number | null;
  sentCount: number | null;
  successCount: number | null;
  failCount: number | null;
  lastError: string | null;
  audienceSnapshot: Record<string, unknown> | null;
};

export type AdminNotificationTemplate = {
  id: string;
  key: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  deepLink: string | null;
  imageUrl: string | null;
  sound: string | null;
  createdAt: string;
  updatedAt: string;
  variants?: AdminTemplateVariant[];
};

export type AdminTemplateVariant = {
  id: string;
  templateId: string;
  locale: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  deepLink: string | null;
  imageUrl: string | null;
  sound: string | null;
};

export type AdminNotificationDelivery = {
  id: string;
  campaignId: string | null;
  campaignRunId: string | null;
  userId: string | null;
  deviceTokenId: string | null;
  topic: NotificationTopic | null;
  locale: string | null;
  timezone: string | null;
  title: string;
  body: string;
  dataJson: Record<string, unknown> | null;
  deepLink: string | null;
  imageUrl: string | null;
  sound: string | null;
  status: DeliveryStatus;
  providerMsgId: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  queuedAt: string;
  sendingAt: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  createdAt: string;
};

export type CreateCampaignRequest = {
  name: string;
  type?: CampaignType;
  status?: 'SCHEDULED' | 'DRAFT';
  scheduledAt?: string;
  cron?: string;
  tz?: string;
  audienceFilter?: Record<string, unknown>;
  includeTopics?: NotificationTopic[];
  excludeTopics?: NotificationTopic[];
  templateId?: string;
  titleOverride?: string;
  bodyOverride?: string;
  data?: Record<string, unknown>;
  deepLink?: string;
  imageUrl?: string;
  sound?: string;
};

export type UpdateCampaignRequest = {
  name?: string;
  type?: CampaignType;
  status?: CampaignStatus;
  scheduledAt?: string;
  cron?: string;
  tz?: string;
};

export type CreateTemplateRequest = {
  key: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  deepLink?: string;
  imageUrl?: string;
  sound?: string;
};

export type CreateVariantRequest = {
  locale: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  deepLink?: string;
  imageUrl?: string;
  sound?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  cursor: string | null;
  limit: number;
};
