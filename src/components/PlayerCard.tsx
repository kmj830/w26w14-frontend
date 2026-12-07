import { Link } from "react-router";
import { PlayerImage } from "@/components/PlayerImage";
import { StarRating } from "@/components/StarRating";
import {
  cn,
  getGradeBadgeClass,
  getPositionBadgeClass,
  isSafeHttpUrl,
} from "@/lib/utils";

export interface PlayerCardItem {
  id?: string;
  spid?: number | null;
  name: string;
  season: string;
  position: string;
  ovr: number;
  salary: number;
  grade: number;
  club: string;
  nationality: string;
  rating: number;
  imageUrl: string;
  seasonImageUrl?: string | null;
  review: string;
}

interface PlayerCardProps {
  player: PlayerCardItem;
  /** true이면 상세 페이지 링크를 비활성화하고 미리보기 전용으로 렌더링 */
  preview?: boolean;
  className?: string;
}

/**
 * FC 온라인 스카우팅 도시에 스타일의 선수 카드.
 * 목록 페이지 그리드와 선수 등록 페이지 실시간 미리보기에서 공통으로 사용한다.
 */
export function PlayerCard({
  player,
  preview = false,
  className,
}: PlayerCardProps) {
  const cardBody = (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all duration-200",
        !preview &&
          "hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md",
        className
      )}
    >
      {/* 상단 선수 이미지 스테이지 */}
      <div className="pitch-stage relative flex h-48 items-end justify-center overflow-hidden border-b border-border/80 px-4 pt-3">
        {/* 좌상단: OVR + 세부 포지션 배지 */}
        <div className="absolute left-3.5 top-3 z-10 flex flex-col items-center">
          <span className="tnum text-[26px] font-black leading-none tracking-tight text-foreground">
            {player.ovr || 0}
          </span>
          <span
            className={cn(
              "mt-1 inline-flex min-w-[38px] items-center justify-center rounded border px-1.5 py-0.5 text-[10px] font-bold tracking-wider shadow-2xs",
              getPositionBadgeClass(player.position || "ST")
            )}
          >
            {player.position || "POS"}
          </span>
        </div>

        {/* 우상단: 강화 단계(1~13강) + 급여 배지 */}
        <div className="absolute right-3.5 top-3 z-10 flex flex-col items-end gap-1.5">
          <span
            className={cn(
              "tnum inline-flex h-6 min-w-[32px] items-center justify-center rounded border px-1.5 text-xs font-extrabold shadow-2xs",
              getGradeBadgeClass(player.grade || 1)
            )}
            title={`${player.grade}강`}
          >
            +{player.grade || 1}
          </span>
          <span
            className="tnum inline-flex items-center gap-0.5 rounded border border-border bg-card/90 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground backdrop-blur-xs"
            title={`급여 ${player.salary}`}
          >
            급여 <strong className="text-foreground">{player.salary || 0}</strong>
          </span>
        </div>

        {/* 공식 넥슨 액션샷 PNG (실패 시 헤드샷 -> SVG 실루엣 폴백) */}
        <PlayerImage
          src={player.imageUrl}
          alt={`${player.season} ${player.name}`}
          spid={player.spid}
          className={cn(
            "relative z-[1] h-40 w-40 drop-shadow-[0_6px_10px_rgba(17,24,21,0.16)] transition-transform duration-300",
            !preview && "group-hover:scale-[1.04]"
          )}
        />
      </div>

      {/* 하단 선수 메타데이터 & 한 줄 리뷰 */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {isSafeHttpUrl(player.seasonImageUrl) ? (
                <img
                  src={player.seasonImageUrl!.trim()}
                  alt={player.season}
                  referrerPolicy="no-referrer"
                  className="h-4 w-auto max-w-[34px] shrink-0 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : null}
              <span className="truncate text-[11px] font-bold uppercase tracking-wide text-primary">
                {player.season || "SEASON"}
              </span>
            </div>
            <h3 className="mt-0.5 truncate text-base font-bold text-foreground">
              {player.name || "선수 이름"}
            </h3>
          </div>
          <div className="shrink-0 pt-0.5">
            <StarRating value={player.rating || 5} size="sm" />
          </div>
        </div>

        <p className="truncate text-xs text-muted-foreground">
          {player.club || "소속 클럽"} · {player.nationality || "국적"}
        </p>

        <p className="mt-auto line-clamp-2 border-t border-border/70 pt-2.5 text-xs leading-relaxed text-foreground/80">
          {player.review || "인게임 체감 리뷰와 전술 활용 메모가 여기에 표시됩니다."}
        </p>
      </div>
    </article>
  );

  if (preview || !player.id) {
    return cardBody;
  }

  return (
    <Link
      to={`/players/${player.id}`}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {cardBody}
    </Link>
  );
}
