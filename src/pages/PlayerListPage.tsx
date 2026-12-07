import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";
import { PlayerCard } from "@/components/PlayerCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayers } from "@/hooks/usePlayers";
import { cn, extractErrorMessage, resolvePositionGroup } from "@/lib/utils";
import type { PlayerSortOption, PositionFilter } from "@/types/api";

const POSITION_TABS: Array<{ key: PositionFilter; label: string; dot?: string }> = [
  { key: "ALL", label: "전체" },
  { key: "FW", label: "FW", dot: "bg-[#B91C1C]" },
  { key: "MF", label: "MF", dot: "bg-[#15803D]" },
  { key: "DF", label: "DF", dot: "bg-[#1D4ED8]" },
  { key: "GK", label: "GK", dot: "bg-[#B45309]" },
];

const SORT_OPTIONS: Array<{ value: PlayerSortOption; label: string }> = [
  { value: "latest", label: "최신 등록순" },
  { value: "ovrDesc", label: "OVR 높은순" },
  { value: "ratingDesc", label: "평점 높은순" },
  { value: "gradeDesc", label: "강화 높은순" },
  { value: "salaryAsc", label: "급여 낮은순" },
];

/**
 * 메인 선수 목록 페이지 (/).
 * 스쿼드 요약 지표, 포지션 대분류 탭, 통합 검색, 정렬, 반응형 선수 카드 그리드를 제공한다.
 */
export function PlayerListPage() {
  const { data: players = [], isLoading, isError, error, refetch } = usePlayers();

  const [positionFilter, setPositionFilter] = useState<PositionFilter>("ALL");
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState<PlayerSortOption>("latest");

  // 포지션별 선수 수 계산 (탭 배지용)
  const counts = useMemo(() => {
    const map: Record<PositionFilter, number> = {
      ALL: players.length,
      FW: 0,
      MF: 0,
      DF: 0,
      GK: 0,
    };
    for (const p of players) {
      const group = resolvePositionGroup(p.position);
      map[group] += 1;
    }
    return map;
  }, [players]);

  // 전체 스쿼드 요약 지표 계산
  const summary = useMemo(() => {
    if (players.length === 0) {
      return { count: 0, avgOvr: "0.0", totalSalary: 0, avgRating: "0.0" };
    }
    const ovrSum = players.reduce((acc, p) => acc + p.ovr, 0);
    const salarySum = players.reduce((acc, p) => acc + p.salary, 0);
    const ratingSum = players.reduce((acc, p) => acc + p.rating, 0);
    return {
      count: players.length,
      avgOvr: (ovrSum / players.length).toFixed(1),
      totalSalary: salarySum,
      avgRating: (ratingSum / players.length).toFixed(1),
    };
  }, [players]);

  // 필터 + 검색 + 정렬이 적용된 표시 목록
  const filteredPlayers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const list = players.filter((p) => {
      if (
        positionFilter !== "ALL" &&
        resolvePositionGroup(p.position) !== positionFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.season.toLowerCase().includes(q) ||
        p.club.toLowerCase().includes(q) ||
        p.nationality.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "ovrDesc":
          return b.ovr - a.ovr || b.grade - a.grade;
        case "ratingDesc":
          return b.rating - a.rating || b.ovr - a.ovr;
        case "gradeDesc":
          return b.grade - a.grade || b.ovr - a.ovr;
        case "salaryAsc":
          return a.salary - b.salary || b.ovr - a.ovr;
        case "latest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [players, positionFilter, keyword, sortBy]);

  const hasActiveFilter = positionFilter !== "ALL" || keyword.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            MY SCOUTING ARCHIVE
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            내 선수 스카우트 노트
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            직접 영입하거나 테스트한 FC 온라인 선수들의 오버롤, 급여, 강화 단계와
            체감 리뷰를 관리합니다.
          </p>
        </div>

        <Button asChild size="lg" className="w-full shrink-0 sm:w-auto">
          <Link to="/players/new">
            <Plus className="size-4" />
            새 선수 등록
          </Link>
        </Button>
      </div>

      {/* 스쿼드 요약 지표 스트립 */}
      <section
        aria-label="스쿼드 요약 지표"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">등록 선수</p>
          <p className="tnum mt-1 text-2xl font-extrabold text-foreground">
            {isLoading ? "—" : summary.count}
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              명
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">평균 OVR</p>
          <p className="tnum mt-1 text-2xl font-extrabold text-primary">
            {isLoading ? "—" : summary.avgOvr}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">총 급여 합계</p>
          <p className="tnum mt-1 text-2xl font-extrabold text-foreground">
            {isLoading ? "—" : summary.totalSalary}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">평균 체감 평점</p>
          <p className="tnum mt-1 text-2xl font-extrabold text-foreground">
            {isLoading ? "—" : summary.avgRating}
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              / 5.0
            </span>
          </p>
        </div>
      </section>

      {/* 필터 바: 포지션 탭 + 검색 + 정렬 */}
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="포지션 대분류 필터"
        >
          {POSITION_TABS.map((tab) => {
            const active = positionFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPositionFilter(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                    : "border-transparent bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab.dot && (
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      active ? "bg-white" : tab.dot
                    )}
                  />
                )}
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "tnum rounded px-1 py-0.5 text-[10px] leading-none",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-card text-muted-foreground"
                  )}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="선수명, 시즌, 클럽, 국적 검색..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="pl-9 pr-8"
              aria-label="선수 검색"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword("")}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as PlayerSortOption)}
            aria-label="정렬 기준"
            className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 본문 상태 분기: 로딩 / 에러 / 빈 목록 / 필터 결과 없음 / 카드 그리드 */}
      {isLoading ? (
        <div
          aria-label="선수 목록 로딩 중"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <Skeleton className="h-48 w-full rounded-none" />
              <div className="space-y-2.5 p-4">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="mt-2 h-8 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/70 px-6 py-14 text-center">
          <AlertCircle className="size-9 text-destructive" />
          <h2 className="mt-3 text-base font-bold text-foreground">
            선수 목록을 불러오지 못했습니다
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            {extractErrorMessage(error)}
          </p>
          <Button
            variant="outline"
            onClick={() => void refetch()}
            className="mt-5"
          >
            <RefreshCw className="size-4" />
            다시 시도
          </Button>
        </div>
      ) : players.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <Users className="size-6" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground">
            아직 등록된 선수가 없습니다
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            첫 FC 온라인 선수를 등록하고 나만의 체감 리뷰와 스탯 노트를
            기록해 보세요.
          </p>
          <Button asChild className="mt-5">
            <Link to="/players/new">
              <Plus className="size-4" />
              첫 선수 등록하기
            </Link>
          </Button>
        </div>
      ) : filteredPlayers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Search className="size-8 text-muted-foreground/70" />
          <h2 className="mt-3 text-base font-bold text-foreground">
            조건에 맞는 선수가 없습니다
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            다른 검색어를 입력하거나 포지션 필터를 초기화해 보세요.
          </p>
          {hasActiveFilter && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setPositionFilter("ALL");
                setKeyword("");
              }}
            >
              <RotateCcw className="size-3.5" />
              필터 초기화
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <p className="tnum">
              총 <strong className="text-foreground">{filteredPlayers.length}</strong>명
              표시 중
              {hasActiveFilter && ` (전체 ${players.length}명)`}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setPositionFilter("ALL");
                  setKeyword("");
                }}
                className="font-medium text-primary hover:underline cursor-pointer"
              >
                필터 초기화
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPlayers.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
