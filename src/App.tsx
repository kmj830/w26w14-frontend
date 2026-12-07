import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Toaster } from "@/components/ui/sonner";
import { LoginPage } from "@/pages/LoginPage";
import { PlayerCreatePage } from "@/pages/PlayerCreatePage";
import { PlayerDetailPage } from "@/pages/PlayerDetailPage";
import { PlayerListPage } from "@/pages/PlayerListPage";
import { SignupPage } from "@/pages/SignupPage";

/** 전역 TanStack Query 클라이언트 설정 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * 애플리케이션 루트 컴포넌트.
 * React Router v8 선언적 라우팅으로 공개 페이지(/login, /signup)와
 * JWT 인증이 필요한 보호 페이지(/, /players/new, /players/:id)를 분리한다.
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* 공개 인증 라우트 */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* JWT 보호 라우트 */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<PlayerListPage />} />
              <Route path="/players/new" element={<PlayerCreatePage />} />
              <Route path="/players/:id" element={<PlayerDetailPage />} />
            </Route>
          </Route>

          {/* 정의되지 않은 경로는 메인으로 리다이렉트 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
