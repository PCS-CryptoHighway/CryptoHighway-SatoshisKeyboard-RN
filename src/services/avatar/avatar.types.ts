export interface IAvatar {
  id: string;
  url: string;
  kind: AvatarKind;
}

export type AvatarKind = 'HUMAN' | 'AI' | 'ANIMAL';
