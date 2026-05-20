import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosError, AxiosRequestConfig } from 'axios';
import type { ApiErrorResponse, ApiSuccessResponse } from '../types/api.types';
import apiClient from './client';

export interface AxiosQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
}

export type AxiosBaseQueryError = {
  status?: number;
  data?: ApiErrorResponse;
};

export const axiosBaseQuery: BaseQueryFn<
  AxiosQueryArgs,
  unknown,
  AxiosBaseQueryError
> = async ({ url, method = 'GET', data, params }) => {
  try {
    const result = await apiClient({ url, method, data, params });
    const body = result.data as ApiSuccessResponse<unknown>;
    return { data: body.data };
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    return {
      error: {
        status: axiosError.response?.status,
        data: axiosError.response?.data,
      },
    };
  }
};
