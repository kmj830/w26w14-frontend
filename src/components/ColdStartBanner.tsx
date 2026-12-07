import { Loader2 } from "lucide-react";
import { useNetworkStore } from "@/store/useNetworkStore";

/**
 * Render Free 플랜 슬립(콜드 스타트) 대응 안내 배너.
 * API 요청이 3초 이상 응답하지 않을 때 화면 상단에 자동 표시된다.
 */
export function ColdStartBanner() {
  const isColdStarting = useNetworkStore((s) => s.isColdStarting);

  if (!isColdStarting) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-900 sm:text-sm"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
        <Loader2 className="size-4 shrink-0 animate-spin text-amber-700" />
        <span>
          백엔드 서버를 깨우는 중입니다. 무료 플랜 첫 요청은 최대 1분 정도 소요될 수 있습니다...
        </span>
      </div>
    </div>
  );
}
