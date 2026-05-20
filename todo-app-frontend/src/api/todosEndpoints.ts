import { API_ENDPOINTS } from '../constants/api';
import type { PaginatedData } from '../types/api.types';
import type {
  CreateTodoPayload,
  Todo,
  TodoQueryParams,
  TodoStats,
  UpdateTodoPayload,
} from '../types/todo.types';
import { baseApi } from './baseApi';

export const todosApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTodos: build.query<PaginatedData<Todo>, TodoQueryParams>({
      query: (params) => ({
        url: API_ENDPOINTS.TODOS.BASE,
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({ type: 'Todo' as const, id })),
              { type: 'Todo', id: 'LIST' },
            ]
          : [{ type: 'Todo', id: 'LIST' }],
    }),
    getTodoStats: build.query<TodoStats, void>({
      query: () => ({ url: API_ENDPOINTS.TODOS.STATS }),
      providesTags: ['TodoStats'],
    }),
    getTodoById: build.query<Todo, string>({
      query: (id) => ({ url: API_ENDPOINTS.TODOS.BY_ID(id) }),
      providesTags: (_result, _error, id) => [{ type: 'Todo', id }],
    }),
    createTodo: build.mutation<Todo, CreateTodoPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.TODOS.BASE,
        method: 'POST',
        data: body,
      }),
      invalidatesTags: [{ type: 'Todo', id: 'LIST' }, 'TodoStats'],
    }),
    updateTodo: build.mutation<Todo, { id: string; payload: UpdateTodoPayload }>({
      query: ({ id, payload }) => ({
        url: API_ENDPOINTS.TODOS.BY_ID(id),
        method: 'PUT',
        data: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Todo', id },
        { type: 'Todo', id: 'LIST' },
        'TodoStats',
      ],
    }),
    deleteTodo: build.mutation<{ id: string }, string>({
      query: (id) => ({
        url: API_ENDPOINTS.TODOS.BY_ID(id),
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Todo', id },
        { type: 'Todo', id: 'LIST' },
        'TodoStats',
      ],
    }),
    toggleTodo: build.mutation<Todo, string>({
      query: (id) => ({
        url: API_ENDPOINTS.TODOS.TOGGLE(id),
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Todo', id },
        { type: 'Todo', id: 'LIST' },
        'TodoStats',
      ],
    }),
  }),
});

export const {
  useGetTodosQuery,
  useLazyGetTodosQuery,
  useGetTodoStatsQuery,
  useGetTodoByIdQuery,
  useLazyGetTodoByIdQuery,
  useCreateTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
  useToggleTodoMutation,
} = todosApi;
