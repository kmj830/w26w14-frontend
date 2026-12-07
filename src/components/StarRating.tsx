import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (next: number) => void;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}

const SIZE_CLASS = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

/**
 * 1~5 체감 별점 표시 및 입력 컴포넌트.
 * onChange가 없으면 읽기 전용, 전달되면 클릭으로 점수를 선택할 수 있다.
 */
export function StarRating({
  value,
  onChange,
  size = "sm",
  showValue = false,
}: StarRatingProps) {
  const interactive = Boolean(onChange);

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`체감 평점 5점 만점에 ${value}점`}
    >
      {[1, 2, 3, 4, 5].map((score) => {
        const filled = score <= value;
        if (interactive) {
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange?.(score)}
              aria-label={`${score}점 선택`}
              className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Star
                className={cn(
                  SIZE_CLASS[size],
                  filled
                    ? "fill-amber-400 text-amber-500"
                    : "fill-transparent text-slate-300"
                )}
              />
            </button>
          );
        }

        return (
          <Star
            key={score}
            className={cn(
              SIZE_CLASS[size],
              filled
                ? "fill-amber-400 text-amber-500"
                : "fill-transparent text-slate-300"
            )}
          />
        );
      })}
      {showValue && (
        <span className="tnum ml-1 text-xs font-semibold text-foreground/80">
          {value}.0
        </span>
      )}
    </div>
  );
}
