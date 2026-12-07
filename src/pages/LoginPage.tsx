import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Loader2, Lock, Mail, Shield } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/api/authApi";
import { ColdStartBanner } from "@/components/ColdStartBanner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractErrorMessage } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * 로그인 페이지 (/login).
 * 이미 유효한 Access Token이 있으면 메인 선수 목록(/)으로 이동한다.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("이메일과 비밀번호를 모두 입력하세요.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.login({ email: trimmedEmail, password });
      setAuth(res.access_token, res.refresh_token, trimmedEmail);
      toast.success("로그인되었습니다.");
      navigate("/", { replace: true });
    } catch (error) {
      setErrorMsg(
        extractErrorMessage(
          error,
          "로그인에 실패했습니다. 이메일과 비밀번호를 확인하세요."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ColdStartBanner />

      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-[1.05fr_1fr]">
          {/* 좌측 서비스 소개 패널 */}
          <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
                <Shield className="size-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold tracking-tight">FC SCOUT</p>
                <p className="text-[11px] text-white/75">
                  FC Online 스카우트 노트
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
                PERSONAL SCOUTING DOSSIER
              </p>
              <h1 className="text-2xl font-bold leading-snug tracking-tight">
                직접 써본 FC 온라인 선수들의
                <br />
                체감과 스탯을 한 곳에 기록하세요.
              </h1>
              <p className="text-sm leading-relaxed text-white/80">
                시즌별 오버롤·급여·강화 단계와 공식 넥슨 액션샷을 기반으로 나만의
                영입 후보와 스쿼드 평가 노트를 안전하게 관리할 수 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-5 text-xs">
              <div>
                <p className="font-bold text-white">JWT + RLS</p>
                <p className="mt-0.5 text-white/70">계정별 데이터 격리</p>
              </div>
              <div>
                <p className="font-bold text-white">공식 액션샷</p>
                <p className="mt-0.5 text-white/70">SPID 자동 이미지</p>
              </div>
              <div>
                <p className="font-bold text-white">포지션 분석</p>
                <p className="mt-0.5 text-white/70">OVR·급여·평점 요약</p>
              </div>
            </div>
          </div>

          {/* 우측 로그인 폼 */}
          <div className="flex items-center justify-center p-6 sm:p-10">
            <Card className="w-full max-w-sm border-0 shadow-none">
              <CardHeader className="px-0 pt-0">
                <div className="mb-3 flex items-center gap-2 lg:hidden">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Shield className="size-4" />
                  </span>
                  <span className="text-sm font-extrabold tracking-tight">
                    FC SCOUT
                  </span>
                </div>
                <CardTitle className="text-xl font-bold">로그인</CardTitle>
                <CardDescription>
                  Supabase 계정 이메일과 비밀번호로 로그인하세요.
                </CardDescription>
              </CardHeader>

              <CardContent className="px-0 pb-0">
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">이메일</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        placeholder="test@fconline.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="login-password">비밀번호</Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="비밀번호 입력 (6자 이상)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting && <Loader2 className="size-4 animate-spin" />}
                    로그인
                  </Button>
                </form>

                <p className="mt-6 text-center text-xs text-muted-foreground">
                  아직 계정이 없으신가요?{" "}
                  <Link
                    to="/signup"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    회원가입
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
