export type AdminGameStatus = 'ACTIVE' | 'INACTIVE';
export type AdminItemStatus = 'ACTIVE' | 'INACTIVE';

export type AdminGame = {
  id: string;
  name: string;
  slug?: string | null;
  description: string;
  status: AdminGameStatus;
  icon: string;
  gameCode: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminCategory = {
  id: string;
  name: string;
  gameId?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminItem = {
  id: string;
  name: string;
  description: string;
  status: AdminItemStatus;
  imageUrl: string;
  itemCode: string;
  gameId?: string | null;
  categoryId?: string | null;
  metadata?: Record<string, unknown> | null;
  consumable?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateGameRequest = {
  name: string;
  description: string;
  status: AdminGameStatus;
  icon: string;
  gameCode: string;
};

export type UpdateGameRequest = Partial<CreateGameRequest>;

export type CreateItemRequest = {
  name: string;
  description: string;
  status: AdminItemStatus;
  imageUrl: string;
  itemCode: string;
  gameId?: string;
  categoryId?: string;
  metadata?: Record<string, unknown>;
  consumable?: boolean;
};

export type UpdateItemRequest = Partial<Omit<CreateItemRequest, 'itemCode'>>;

export type CreateCategoryRequest = {
  name: string;
};

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>;
