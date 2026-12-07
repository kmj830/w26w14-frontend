import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  Footprints,
  Globe,
  Hash,
  Loader2,
  Pencil,
  Shield,
  Trash2,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PlayerForm, toFormValues } from "@/components/PlayerForm";
import { PlayerImage } from "@/components/PlayerImage";
import { StarRating } from "@/components/StarRating";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeletePlayer,
  usePlayer,
  useUpdatePlayer,
} from "@/hooks/usePlayers";
import {
  cn,
  extractErrorMessage,
  formatDate,
  getGradeBadgeClass,
  getGradeTierLabel,
  getPositionBadgeClass,
  getPositionSoftClass,
  isSafeHttpUrl,
} from "@/lib/utils";
import type { UpdatePlayerRequest } from "@/types/api";

/**
 * 선수 상세 조회 / 인라인 수정 / 삭제 페이지 (/players/:id).
 * 유튜브 리뷰 검색 및 넥슨 공식 데이터센터 외부 검색 링크를 함께 제공한다.
 */
export function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: player, isLoading, isError, error } = usePlayer(id);
  const updateMutation = useUpdatePlayer(id ?? "");
  const deleteMutation = useDeletePlayer();

  const [isEditing, setIsEditing] = useState(false);

  const handleUpdate = async (payload: UpdatePlayerRequest) => {
    try {
      const updated = await updateMutation.mutateAsync(payload);
      setIsEditing(false);
      toast.success(`${updated.season} ${updated.name} 정보가 수정되었습니다.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "선수 정보 수정에 실패했습니다."));
    }
  };

  const handleDelete = async () => {
    if (!player) return;
    try {
      await deleteMutation.mutateAsync(player.id);
      toast.success(`${player.season} ${player.name} 선수가 삭제되었습니다.`);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "선수 삭제에 실패했습니다."));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-36" />
        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Skeleton className="h-96 rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !player) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50/70 px-6 py-14 text-center">
        <AlertCircle className="mx-auto size-10 text-destructive" />
        <h1 className="mt-3 text-lg font-bold text-foreground">
          선수를 찾을 수 없습니다
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {extractErrorMessage(
            error,
            "삭제되었거나 접근 권한이 없는 선수 정보입니다."
          )}
        </p>
        <Button asChild variant="outline" className="mt-5">
          <Link to="/">
            <ArrowLeft className="size-4" />
            선수 목록으로 돌아가기
          </Link>
        </Button>
      </div>
    );
  }

  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `FC온라인 ${player.season} ${player.name} 리뷰`
  )}`;

  const datacenterUrl = player.spid
    ? `https://fconline.nexon.com/DataCenter/PlayerInfo?spid=${player.spid}&n1Strong=${player.grade}`
    : `https://fconline.nexon.com/datacenter/index?strPlayerName=${encodeURIComponent(
        player.name
      )}`;

  return (
    <div className="space-y-6">
      {/* 상단 내비게이션 + 수정/삭제 액션 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          선수 목록으로 돌아가기
        </Link>

        {!isEditing && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="size-3.5" />
              수정
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="size-3.5" />
                  삭제
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>선수를 삭제하시겠습니까?</AlertDialogTitle>
                  <AlertDialogDescription>
                    <strong>
                      {player.season} {player.name} (+{player.grade})
                    </strong>{" "}
                    선수와 작성한 체감 리뷰가 영구적으로 삭제되며 복구할 수
                    없습니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => void handleDelete()}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending && (
                      <Loader2 className="size-4 animate-spin" />
                    )}
                    삭제 확인
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {isEditing ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {player.season} {player.name} 정보 수정
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PlayerForm
              initialValues={toFormValues(player)}
              submitLabel="수정 내용 저장"
              submitting={updateMutation.isPending}
              onCancel={() => setIsEditing(false)}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* 좌측 대형 선수 프로필 스테이지 */}
          <Card className="overflow-hidden">
            <div className="pitch-stage-hero relative flex h-80 items-end justify-center px-6 pt-6">
              {/* 좌상단 OVR + 포지션 */}
              <div className="absolute left-5 top-5 z-10 flex flex-col items-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  OVR
                </span>
                <span className="tnum text-4xl font-black leading-none tracking-tight text-foreground">
                  {player.ovr}
                </span>
                <span
                  className={cn(
                    "mt-2 inline-flex min-w-[48px] items-center justify-center rounded border px-2 py-0.5 text-xs font-extrabold tracking-wider shadow-xs",
                    getPositionBadgeClass(player.position)
                  )}
                >
                  {player.position}
                </span>
              </div>

              {/* 우상단 강화 단계 + 급여 */}
              <div className="absolute right-5 top-5 z-10 flex flex-col items-end gap-2">
                <div className="flex flex-col items-end">
                  <span
                    className={cn(
                      "tnum inline-flex h-8 min-w-[44px] items-center justify-center rounded-md border px-2 text-sm font-black shadow-xs",
                      getGradeBadgeClass(player.grade)
                    )}
                  >
                    +{player.grade}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold text-muted-foreground">
                    {getGradeTierLabel(player.grade)}
                  </span>
                </div>
                <span className="tnum rounded-md border border-border bg-card/90 px-2.5 py-1 text-xs font-semibold text-muted-foreground shadow-2xs">
                  급여 <strong className="text-foreground">{player.salary}</strong>
                </span>
              </div>

              <PlayerImage
                src={player.imageUrl}
                alt={`${player.season} ${player.name}`}
                spid={player.spid}
                className="relative z-[1] h-64 w-64 drop-shadow-[0_12px_18px_rgba(17,24,21,0.22)]"
              />
            </div>

            {/* 외부 리뷰/데이터센터 링크 */}
            <div className="space-y-2 border-t border-border bg-card p-4">
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="inline-flex items-center gap-2">
                    <PlayCircle className="size-4 text-red-600" />
                    유튜브 리뷰 검색
                  </span>
                  <ExternalLink className="size-3.5 text-muted-foreground" />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <a
                  href={datacenterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Shield className="size-4 text-primary" />
                    넥슨 데이터센터 상세 보기
                  </span>
                  <ExternalLink className="size-3.5 text-muted-foreground" />
                </a>
              </Button>
            </div>
          </Card>

          {/* 우측 스카우팅 리포트 본문 */}
          <div className="space-y-5">
            <Card>
              <CardContent className="space-y-5 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      {isSafeHttpUrl(player.seasonImageUrl) && (
                        <img
                          src={player.seasonImageUrl!.trim()}
                          alt={player.season}
                          referrerPolicy="no-referrer"
                          className="h-5 w-auto max-w-[44px] object-contain"
                        />
                      )}
                      <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                        {player.season}
                      </span>
                      <span
                        className={cn(
                          "rounded border px-2 py-0.5 text-[11px] font-bold",
                          getPositionSoftClass(player.position)
                        )}
                      >
                        {player.positionGroup} · {player.position}
                      </span>
                    </div>
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground">
                      {player.name}
                    </h1>
                  </div>

                  <div className="rounded-lg border border-border bg-muted/50 px-3.5 py-2 text-right">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      내 체감 평점
                    </p>
                    <div className="mt-1">
                      <StarRating value={player.rating} size="md" showValue />
                    </div>
                  </div>
                </div>

                {/* 핵심 속성 그리드 */}
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-3">
                    <Shield className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-muted-foreground">
                        소속 클럽 / 팀컬러
                      </dt>
                      <dd className="truncate text-sm font-semibold text-foreground">
                        {player.club}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-3">
                    <Globe className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-muted-foreground">
                        국적
                      </dt>
                      <dd className="truncate text-sm font-semibold text-foreground">
                        {player.nationality}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-3">
                    <Footprints className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-muted-foreground">
                        주발 / 약발
                      </dt>
                      <dd className="truncate text-sm font-semibold text-foreground">
                        {player.preferredFoot}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-3">
                    <Hash className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-muted-foreground">
                        SPID (넥슨 고유 코드)
                      </dt>
                      <dd className="tnum truncate text-sm font-semibold text-foreground">
                        {player.spid ?? "미입력"}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
                  <span className="tnum inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5" />
                    등록일: {formatDate(player.createdAt)}
                  </span>
                  <span className="tnum">
                    OVR {player.ovr} · 급여 {player.salary} · +{player.grade}강
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* 인게임 체감 리뷰 카드 */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">인게임 체감 리뷰 &amp; 메모</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap rounded-lg border border-border/70 bg-muted/30 p-4 text-sm leading-7 text-foreground/90">
                  {player.review}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
