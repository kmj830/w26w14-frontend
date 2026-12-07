import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useNetworkStore } from "@/store/useNetworkStore";
import type { SupabaseTokenResponse } from "@/types/api";

/**
 * 백엔드 기본 URL.
 * 배포 시 Vercel 환경 변수(VITE_API_BASE_URL)에서 주입되며,
 * 실수로 포함된 끝 슬래시(/)는 제거해 중복 슬래시 오류를 방지한다.
 */
const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

/** Render Free 콜드 스타트(최대 약 50초)를 고려해 timeout을 60초로 설정 */
export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ---- 콜드 스타트(3초 지연) 감지 타이머 관리 ---- */
let pendingCount = 0;
let coldStartTimer: ReturnType<typeof setTimeout> | null = null;

function onRequestStart() {
  pendingCount += 1;
  if (pendingCount === 1 && !coldStartTimer) {
    coldStartTimer = setTimeout(() => {
      if (pendingCount > 0) {
        useNetworkStore.getState().setColdStarting(true);
      }
    }, 3_000);
  }
}

function onRequestEnd() {
  pendingCount = Math.max(0, pendingCount - 1);
  if (pendingCount === 0) {
    if (coldStartTimer) {
      clearTimeout(coldStartTimer);
      coldStartTimer = null;
    }
    useNetworkStore.getState().setColdStarting(false);
  }
}

/* ---- 요청 인터셉터: JWT Bearer 자동 첨부 ---- */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    onRequestStart();
    const token = useAuthStore.getState().accessToken;
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    onRequestEnd();
    return Promise.reject(error);
  }
);

/* ---- 응답 인터셉터: 401 자동 Refresh Token 재발급 (Single-Flight 큐) ---- */
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (newToken: string) => void;
  reject: (err: unknown) => void;
}> = [];

function flushQueue(error: unknown, token: string | null) {
  failedQueue.forEach((item) => {
    if (token) {
      item.resolve(token);
    } else {
      item.reject(error);
    }
  });
  failedQueue = [];
}

function redirectToLogin() {
  useAuthStore.getState().clearAuth();
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

axiosInstance.interceptors.response.use(
  (response) => {
    onRequestEnd();
    return response;
  },
  async (error: AxiosError) => {
    onRequestEnd();

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? "";

    // 인증 API 자체에서 발생한 401(잘못된 비밀번호, 만료된 refresh 등)은 재시도하지 않는다.
    const isAuthEndpoint =
      requestUrl.includes("/api/v1/auth/login") ||
      requestUrl.includes("/api/v1/auth/signup") ||
      requestUrl.includes("/api/v1/auth/refresh");

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    const { refreshToken } = useAuthStore.getState();
    if (!refreshToken) {
      redirectToLogin();
      return Promise.reject(error);
    }

    // 이미 다른 요청이 토큰을 갱신 중이면 대기 큐에 적재한다.
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // 인터셉터 재귀 호출을 피하기 위해 기본 axios로 refresh 요청 전송
      const { data } = await axios.post<SupabaseTokenResponse>(
        `${BASE_URL}/api/v1/auth/refresh`,
        { refreshToken },
        {
          timeout: 60_000,
          headers: { "Content-Type": "application/json" },
        }
      );

      useAuthStore.getState().setTokens(data.access_token, data.refresh_token);
      flushQueue(null, data.access_token);

      originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      redirectToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
