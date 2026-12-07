import { axiosInstance } from "@/api/axiosInstance";
import type {
  AuthRequest,
  RefreshTokenRequest,
  SupabaseTokenResponse,
} from "@/types/api";

/**
 * Supabase 인증 프록시 API 호출 모듈.
 */
export const authApi = {
  /** 이메일/비밀번호 로그인 -> JWT Access/Refresh Token 발급 */
  login: async (payload: AuthRequest): Promise<SupabaseTokenResponse> => {
    const { data } = await axiosInstance.post<SupabaseTokenResponse>(
      "/api/v1/auth/login",
      payload
    );
    return data;
  },

  /** 회원가입 (Supabase Authentication 사용자 생성) */
  signup: async (payload: AuthRequest): Promise<Record<string, unknown>> => {
    const { data } = await axiosInstance.post<Record<string, unknown>>(
      "/api/v1/auth/signup",
      payload
    );
    return data;
  },

  /** Refresh Token으로 Access Token 재발급 */
  refresh: async (
    payload: RefreshTokenRequest
  ): Promise<SupabaseTokenResponse> => {
    const { data } = await axiosInstance.post<SupabaseTokenResponse>(
      "/api/v1/auth/refresh",
      payload
    );
    return data;
  },

  /** 로그아웃 (Supabase 세션 종료) */
  logout: async (accessToken: string): Promise<void> => {
    await axiosInstance.post("/api/v1/auth/logout", null, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  },
};
