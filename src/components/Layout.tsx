import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus, Shield, Users } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/api/authApi";
import { ColdStartBanner } from "@/components/ColdStartBanner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * 로그인 후 공통 상단 내비게이션 레이아웃.
 */
export function Layout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, email, clearAuth } = useAuthStore();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      if (accessToken) {
        await authApi.logout(accessToken);
      }
    } catch {
      // 서버 세션이 이미 만료된 경우에도 클라이언트 인증 정보는 안전하게 정리한다.
    } finally {
      clearAuth();
      queryClient.clear();
      setLoggingOut(false);
      toast.success("로그아웃되었습니다.");
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ColdStartBanner />

      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* 브랜드 로고 + 주요 내비게이션 */}
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Shield className="size-4.5" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-extrabold tracking-tight text-foreground">
                  FC SCOUT
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                  FC Online 스카우트 노트
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 sm:flex" aria-label="주 메뉴">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Users className="size-4" />
                선수 목록
              </NavLink>
              <NavLink
                to="/players/new"
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Plus className="size-4" />
                선수 등록
              </NavLink>
            </nav>
          </div>

          {/* 우측 사용자 이메일 + 모바일 등록 + 로그아웃 */}
          <div className="flex items-center gap-2.5">
            {email && (
              <span
                title={email}
                className="hidden max-w-[200px] truncate rounded-full border border-border bg-muted/70 px-3 py-1 text-xs font-medium text-muted-foreground md:inline-block"
              >
                {email}
              </span>
            )}
            <Button asChild size="sm" className="sm:hidden">
              <Link to="/players/new">
                <Plus className="size-3.5" />
                등록
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">로그아웃</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card/60 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>FC Online 스카우트 노트 — 개인 맞춤형 선수 체감·스탯 아카이브</p>
          <p className="tnum">Data &amp; Player Assets © NEXON Korea</p>
        </div>
      </footer>
    </div>
  );
}
