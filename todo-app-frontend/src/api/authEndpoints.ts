import { API_ENDPOINTS } from '../constants/api';
import type {
  AuthResponse,
  AuthTokens,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  ResendVerificationPayload,
  ResetPasswordPayload,
  SignupPayload,
  User,
  VerifyEmailPayload,
} from '../types/auth.types';
import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.LOGIN,
        method: 'POST',
        data: body,
      }),
    }),
    signup: build.mutation<AuthResponse, SignupPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.SIGNUP,
        method: 'POST',
        data: body,
      }),
    }),
    verifyEmail: build.mutation<MessageResponse, VerifyEmailPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.VERIFY_EMAIL,
        method: 'POST',
        data: body,
      }),
    }),
    resendVerification: build.mutation<MessageResponse, ResendVerificationPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
        method: 'POST',
        data: body,
      }),
    }),
    forgotPassword: build.mutation<MessageResponse, ForgotPasswordPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        method: 'POST',
        data: body,
      }),
    }),
    resetPassword: build.mutation<MessageResponse, ResetPasswordPayload>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.RESET_PASSWORD,
        method: 'POST',
        data: body,
      }),
    }),
    getMe: build.query<User, void>({
      query: () => ({ url: API_ENDPOINTS.AUTH.ME }),
      providesTags: ['User'],
    }),
    refreshTokens: build.mutation<AuthTokens, { refreshToken: string }>({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.REFRESH,
        method: 'POST',
        data: body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useRefreshTokensMutation,
} = authApi;
