import { IWallet } from '../../../services/profile/profile.types';

/**
 * Admin user list item type
 */
export interface AdminUser {
  id: string;
  username: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  platform: string;
  isVerified: boolean;
  isSuspended: boolean;
  lastLoginAt?: string;
  createdAt: string;
  roles: string[];
}

/**
 * Admin user detail type (includes wallet info)
 */
export interface AdminUserDetail extends AdminUser {
  provider: string;
  status: string;
  updatedAt: string;
  suspendedAt?: string;
}

/**
 * Admin wallet type - extends IWallet with admin fields
 */
export type AdminWallet = IWallet;
