import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Loader2, Lock, Mail, Shield, UserPlus } from "lucide-react";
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
 * 회원가입 페이지 (/signup).
 * Supabase 비밀번호 정책(최소 6자 이상) 및 비밀번호 확인 일치를 클라이언트에서 먼저 검증한다.
 */
export function SignupPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("올바른 이메일 주소를 입력하세요.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("비밀번호는 최소 6자 이상이어야 합니다.");
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMsg("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.signup({ email: trimmedEmail, password });
      toast.success("회원가입이 완료되었습니다. 로그인해 주세요.");
      navigate("/login", { replace: true });
    } catch (error) {
      setErrorMsg(
        extractErrorMessage(
          error,
          "회원가입에 실패했습니다. 이미 등록된 이메일인지 확인하세요."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ColdStartBanner />

      <div className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full shadow-sm">
          <CardHeader>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Shield className="size-4" />
              </span>
              <span className="text-sm font-extrabold tracking-tight">
                FC SCOUT
              </span>
            </div>
            <CardTitle className="flex items-center gap-2 text-xl font-bold">
              <UserPlus className="size-5 text-primary" />
              회원가입
            </CardTitle>
            <CardDescription>
              나만의 FC 온라인 선수 스카우트 노트를 시작하세요.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="signup-email">이메일</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    placeholder="user@fconline.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-password">비밀번호 (최소 6자)</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="6자 이상 입력"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-password-confirm">비밀번호 확인</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="비밀번호 재입력"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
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
                계정 만들기
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              이미 계정이 있으신가요?{" "}
              <Link
                to="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                로그인으로 돌아가기
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
