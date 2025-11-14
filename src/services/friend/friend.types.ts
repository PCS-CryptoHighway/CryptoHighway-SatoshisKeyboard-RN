export interface ICreateFriendRequest {
  username: string;
}

export interface IFriend {
  id: string;
  username: string;
  name: string;
  avatarUrl: string;
  createdAt: string;
}

export interface IFriendRequest extends IFriend {}
