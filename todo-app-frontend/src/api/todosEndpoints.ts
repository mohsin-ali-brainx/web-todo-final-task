import { API_ENDPOINTS } from '../constants/api';
import type { PaginatedData } from '../types/api.types';
import type {
  CreateTodoPayload,
  Todo,
  TodoQueryParams,
  TodoStats,
  UpdateTodoPayload,
} from '../types/todo.types';
import type { RootState } from '../store';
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
      async onQueryStarted(id, { dispatch, queryFulfilled, getState }) {
        const patches: { undo: () => void }[] = [];
        const cachedArgs = todosApi.util.selectCachedArgsForQuery(
          getState() as RootState,
          'getTodos',
        );
        for (const args of cachedArgs) {
          const patch = dispatch(
            todosApi.util.updateQueryData('getTodos', args, (draft) => {
              const todo = draft.data.find((t) => t.id === id);
              if (todo) {
                todo.completed = !todo.completed;
              }
            }),
          );
          patches.push(patch);
        }
        const detailPatch = dispatch(
          todosApi.util.updateQueryData('getTodoById', id, (draft) => {
            draft.completed = !draft.completed;
          }),
        );
        patches.push(detailPatch);
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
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
