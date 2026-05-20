import { API_ENDPOINTS } from '../constants/api';
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../types/todo.types';
import { baseApi } from './baseApi';

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query<Category[], void>({
      query: () => ({ url: API_ENDPOINTS.CATEGORIES.BASE }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Category' as const, id })),
              { type: 'Category', id: 'LIST' },
            ]
          : [{ type: 'Category', id: 'LIST' }],
    }),
    createCategory: build.mutation<Category, CreateCategoryPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.CATEGORIES.BASE,
        method: 'POST',
        data: body,
      }),
      invalidatesTags: [{ type: 'Category', id: 'LIST' }],
    }),
    updateCategory: build.mutation<
      Category,
      { id: string; payload: UpdateCategoryPayload }
    >({
      query: ({ id, payload }) => ({
        url: API_ENDPOINTS.CATEGORIES.BY_ID(id),
        method: 'PUT',
        data: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
      ],
    }),
    deleteCategory: build.mutation<Category, string>({
      query: (id) => ({
        url: API_ENDPOINTS.CATEGORIES.BY_ID(id),
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Category', id },
        { type: 'Category', id: 'LIST' },
        { type: 'Todo', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useLazyGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
