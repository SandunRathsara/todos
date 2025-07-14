export interface TodoDTO {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt: Date | null;
  tags: string[];
  priority: number;
  createdAt: Date;
  updatedAt: Date;
  userId?: string;
}