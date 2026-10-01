export type NotificationTopic =
  | 'TRADE'
  | 'MARKETING'
  | 'SYSTEM'
  | 'MARKETPLACE'
  | 'SOCIAL';

export const ALL_TOPICS: NotificationTopic[] = [
  'SYSTEM',
  'MARKETPLACE',
  'TRADE',
  'MARKETING',
  'SOCIAL',
];

export interface INotificationDataPayload {
  [key: string]: any;
}

export interface INotification {
  id: string;
  campaignId: string | null;
  campaignRunId: string | null;
  userId: string;
  topic: NotificationTopic;
  locale: string;
  timezone: string;
  title: string;
  body: string;
  dataJson: INotificationDataPayload;
  deepLink: string | null;
  imageUrl: string | null;
  sound: string | null;
  status: string;
  providerMsgId: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  queuedAt: string | null;
  sendingAt: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  dedupeKey: string | null;
  ttlSeconds: number | null;
  createdAt: string;
  updatedAt: string;
}

export type NotificationListResponse = {
  data: INotification[];
  cursor?: string;
  limit?: number;
};

export interface DeviceRegisterPayload {
  token: string;
  platform: 'ANDROID' | 'IOS' | 'WEB';
  locale: string;
  /** Okunamazsa gönderilmez (uydurma bölge yok); Server bu alanı ister → kayıt 400 düşer, loglanır. */
  timezone?: string;
  appVersion?: string;
}

export interface PreferencesUpdatePayload {
  pushEnabled: boolean;
  locale: string;
  timezone: string;
  allowedTopics: NotificationTopic[];
}

export interface INotificationPreferences {
  pushEnabled: boolean;
  locale: string;
  timezone: string;
  allowedTopics: NotificationTopic[];
}
