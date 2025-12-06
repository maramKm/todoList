export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  category?: string;
  priority?: string;
  dueDate?: string;

  ownerId?: number;        // correspond au DTO
  ownerUsername?: string;  // correspond au DTO
}
