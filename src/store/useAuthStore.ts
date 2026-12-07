import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  email: string | null;
  /** 로그인 성공 시 토큰과 사용자 이메일을 저장한다. */
  setAuth: (accessToken: string, refreshToken: string, email: string) => void;
  /** 토큰 자동 재발급(refresh) 성공 시 토큰만 갱신한다. */
  setTokens: (accessToken: string, refreshToken: string) => void;
  /** 로그아웃 또는 인증 만료 시 저장된 인증 정보를 모두 제거한다. */
  clearAuth: () => void;
}

/**
 * Zustand 기반 전역 인증 상태 스토어.
 * sessionStorage를 사용해 브라우저 탭 새로고침 후에도 로그인을 유지하되,
 * 탭을 닫으면 토큰이 자동 정리되도록 보안을 고려했다.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      email: null,
      setAuth: (accessToken, refreshToken, email) =>
        set({ accessToken, refreshToken, email }),
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
      clearAuth: () =>
        set({ accessToken: null, refreshToken: null, email: null }),
    }),
    {
      name: "fc-scout-auth",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
