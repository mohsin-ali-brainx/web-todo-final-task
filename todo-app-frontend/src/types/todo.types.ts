import type {
  FilterOption,
  Priority,
  PriorityFilterOption,
  SortOption,
  SortOrder,
} from '../constants/ui';

export type { Priority, FilterOption, PriorityFilterOption, SortOption, SortOrder };

export type TodoFilter = FilterOption;

export type TodoPriorityFilter = PriorityFilterOption;

export type TodoSortBy = SortOption;

export type TodoSortOrder = SortOrder;

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
}

export interface TodoCategory {
  id: string;
  name: string;
  color: string;
}

export interface TodoCollaboratorUser {
  id: string;
  name: string;
  email: string;
}

export interface TodoCollaborator {
  id: string;
  todoId: string;
  userId: string;
  role: 'viewer' | 'editor';
  invitedAt: string;
  acceptedAt: string | null;
  user: TodoCollaboratorUser;
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  userId: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  category?: TodoCategory | null;
  collaboratorsCount?: number;
  collaborators?: TodoCollaborator[];
}

export interface CreateTodoPayload {
  title: string;
  description?: string;
  priority: Priority;
  categoryId?: string;
  dueDate?: string;
}

export interface UpdateTodoPayload {
  title?: string;
  description?: string;
  priority?: Priority;
  categoryId?: string | null;
  dueDate?: string | null;
  completed?: boolean;
}

export interface TodoQueryParams {
  filter?: TodoFilter;
  priority?: TodoPriorityFilter;
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sortBy?: TodoSortBy;
  sortOrder?: TodoSortOrder;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: string;
}

export interface CreateCategoryPayload {
  name: string;
  color: string;
}

export interface UpdateCategoryPayload {
  name?: string;
  color?: string;
}
