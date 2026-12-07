import { useEffect, useState } from "react";
import { cn, isSafeHttpUrl, resolveHeadshotUrl } from "@/lib/utils";

interface PlayerImageProps {
  src: string;
  alt: string;
  spid?: number | null;
  className?: string;
}

/**
 * FC 온라인 선수 이미지 출력 컴포넌트.
 * 1) 등록된 공식 액션샷(playersAction/p{spid}.png) 또는 외부 URL 표시
 * 2) 로드 실패 시 spid가 있으면 넥슨 미니 페이스온(players/p{pid}.png)으로 1차 폴백
 * 3) 최종 실패 또는 비정상 URL일 경우 깔끔한 인라인 SVG 실루엣으로 폴백
 */
export function PlayerImage({ src, alt, spid, className }: PlayerImageProps) {
  const [stage, setStage] = useState<"primary" | "headshot" | "fallback">(
    isSafeHttpUrl(src) ? "primary" : spid ? "headshot" : "fallback"
  );

  useEffect(() => {
    if (isSafeHttpUrl(src)) {
      setStage("primary");
    } else if (spid && spid > 0) {
      setStage("headshot");
    } else {
      setStage("fallback");
    }
  }, [src, spid]);

  if (stage === "fallback") {
    return (
      <div
        role="img"
        aria-label={`${alt} 기본 이미지`}
        className={cn(
          "flex flex-col items-center justify-center text-primary/35 select-none",
          className
        )}
      >
        <svg
          viewBox="0 0 120 120"
          className="h-24 w-24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="60" cy="40" r="21" fill="currentColor" />
          <path
            d="M24 106C24 83.9086 40.1177 67 60 67C79.8823 67 96 83.9086 96 106"
            fill="currentColor"
          />
        </svg>
        <span className="mt-1 text-[11px] font-medium tracking-wide text-muted-foreground">
          NO PHOTO
        </span>
      </div>
    );
  }

  const resolvedSrc =
    stage === "primary" ? src.trim() : resolveHeadshotUrl(spid!);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === "primary" && spid && spid > 0) {
          const headshot = resolveHeadshotUrl(spid);
          if (headshot !== src.trim()) {
            setStage("headshot");
            return;
          }
        }
        setStage("fallback");
      }}
      className={cn("object-contain object-bottom select-none", className)}
    />
  );
}
