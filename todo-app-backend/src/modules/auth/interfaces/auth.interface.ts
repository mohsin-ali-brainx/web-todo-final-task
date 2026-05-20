import { SafeUser } from '../../users/dto/user-response.dto';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export interface RefreshTokenPayload extends AccessTokenPayload {
  type: 'refresh';
  jti: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export interface SignupResponse {
  user: SafeUser;
  message: string;
}

export interface MessageResponse {
  message: string;
}
