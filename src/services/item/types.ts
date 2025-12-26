export interface IItem {
  id: string;
  name: string;
  imageUrl: string;
  category?: string;
  game?: string;
  description: string;
  metadata: Record<string, any>;
}
    