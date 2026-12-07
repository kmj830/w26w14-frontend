import { AxiosError } from "axios";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ErrorResponse, PositionGroup } from "@/types/api";

/** Tailwind CSS 클래스 병합 유틸리티 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FW_SET = new Set(["ST", "CF", "LW", "RW", "LF", "RF"]);
const MF_SET = new Set(["CAM", "CM", "CDM", "LM", "RM"]);
const DF_SET = new Set(["CB", "LB", "RB", "LWB", "RWB", "SW"]);

/** 세부 포지션 코드를 대분류(FW/MF/DF/GK)로 변환한다. */
export function resolvePositionGroup(position: string): PositionGroup {
  const upper = position.trim().toUpperCase();
  if (FW_SET.has(upper)) return "FW";
  if (MF_SET.has(upper)) return "MF";
  if (DF_SET.has(upper)) return "DF";
  return "GK";
}

/** 포지션 대분류별 FC 온라인 시맨틱 배지 스타일 */
export function getPositionBadgeClass(positionOrGroup: string): string {
  const group =
    positionOrGroup === "FW" ||
    positionOrGroup === "MF" ||
    positionOrGroup === "DF" ||
    positionOrGroup === "GK"
      ? positionOrGroup
      : resolvePositionGroup(positionOrGroup);

  switch (group) {
    case "FW":
      return "bg-[#B91C1C] text-white border-[#991B1B]";
    case "MF":
      return "bg-[#15803D] text-white border-[#166534]";
    case "DF":
      return "bg-[#1D4ED8] text-white border-[#1E40AF]";
    case "GK":
      return "bg-[#B45309] text-white border-[#92400E]";
  }
}

/** 포지션 대분류별 연한 텍스트/배경 스타일 (상세 정보 태그용) */
export function getPositionSoftClass(positionOrGroup: string): string {
  const group =
    positionOrGroup === "FW" ||
    positionOrGroup === "MF" ||
    positionOrGroup === "DF" ||
    positionOrGroup === "GK"
      ? positionOrGroup
      : resolvePositionGroup(positionOrGroup);

  switch (group) {
    case "FW":
      return "bg-red-50 text-[#B91C1C] border-red-200";
    case "MF":
      return "bg-green-50 text-[#15803D] border-green-200";
    case "DF":
      return "bg-blue-50 text-[#1D4ED8] border-blue-200";
    case "GK":
      return "bg-amber-50 text-[#B45309] border-amber-200";
  }
}

/**
 * FC 온라인 강화 단계(1~13강)별 배지 스타일.
 * 1: 기본(슬레이트) / 2~4: 브론즈 / 5~7: 실버 / 8~10: 골드 / 11~13: 플래티넘
 */
export function getGradeBadgeClass(grade: number): string {
  if (grade >= 11) {
    return "bg-gradient-to-b from-[#E0F2FE] to-[#BAE6FD] text-[#0C4A6E] border-[#7DD3FC]";
  }
  if (grade >= 8) {
    return "bg-gradient-to-b from-[#FEF08A] to-[#EAB308] text-[#422006] border-[#CA8A04]";
  }
  if (grade >= 5) {
    return "bg-gradient-to-b from-[#F1F5F9] to-[#CBD5E1] text-[#1E293B] border-[#94A3B8]";
  }
  if (grade >= 2) {
    return "bg-gradient-to-b from-[#E7C6A5] to-[#B87D4B] text-[#2C1606] border-[#9A6234]";
  }
  return "bg-[#475569] text-white border-[#334155]";
}

/** 강화 단계 티어 라벨 */
export function getGradeTierLabel(grade: number): string {
  if (grade >= 11) return "플래티넘";
  if (grade >= 8) return "금카";
  if (grade >= 5) return "은카";
  if (grade >= 2) return "동카";
  return "1카";
}

/** 9자리 SPID로 넥슨 공식 액션샷 PNG URL을 생성한다. */
export function resolveActionshotUrl(spid: number): string {
  return `https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p${spid}.png`;
}

/** SPID(또는 6자리 PID)로 넥슨 공식 미니 페이스온(헤드샷) PNG URL을 생성한다. */
export function resolveHeadshotUrl(spid: number): string {
  const pid = spid % 1000000;
  return `https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/players/p${pid}.png`;
}

/** XSS 방지를 위해 http/https 프로토콜 URL만 허용한다. */
export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** ISO 날짜 문자열을 읽기 쉬운 한국어 날짜로 포맷한다. */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Axios 오류 객체에서 사용자에게 보여줄 메시지를 추출한다. */
export function extractErrorMessage(
  error: unknown,
  fallback = "요청 처리 중 오류가 발생했습니다."
): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as Partial<ErrorResponse> | undefined;
    if (data?.message && typeof data.message === "string") {
      return data.message;
    }
    if (error.code === "ECONNABORTED") {
      return "서버 응답 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.";
    }
    if (!error.response) {
      return "서버에 연결할 수 없습니다. 백엔드 실행 상태 또는 네트워크를 확인해 주세요.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
