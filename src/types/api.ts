/**
 * 백엔드 REST API 요청/응답 타입 정의.
 * Spring Boot DTO(AuthDto.kt, PlayerDto.kt, ErrorResponse.kt)와 1:1로 일치시킨다.
 */

/** 로그인 및 회원가입 요청 DTO */
export interface AuthRequest {
  email: string;
  password: string;
}

/** Supabase 토큰 발급/갱신 응답 DTO (snake_case) */
export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

/** Access Token 재발급 요청 DTO */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/** 백엔드 공통 에러 응답 DTO */
export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}

/** FC 온라인 세부 포지션 코드 */
export const POSITION_CODES = [
  "ST",
  "CF",
  "LW",
  "RW",
  "LF",
  "RF",
  "CAM",
  "CM",
  "CDM",
  "LM",
  "RM",
  "CB",
  "LB",
  "RB",
  "LWB",
  "RWB",
  "SW",
  "GK",
] as const;

export type PositionCode = (typeof POSITION_CODES)[number];

/** 포지션 대분류 필터 타입 */
export type PositionGroup = "FW" | "MF" | "DF" | "GK";
export type PositionFilter = "ALL" | PositionGroup;

/** 정렬 기준 타입 */
export type PlayerSortOption =
  | "latest"
  | "ovrDesc"
  | "ratingDesc"
  | "salaryAsc"
  | "gradeDesc";

/** 선수 조회 응답 DTO */
export interface PlayerResponse {
  id: string;
  createdAt: string;
  userId: string;
  spid: number | null;
  name: string;
  season: string;
  position: PositionCode;
  positionGroup: string;
  ovr: number;
  salary: number;
  grade: number;
  nationality: string;
  club: string;
  preferredFoot: string;
  rating: number;
  imageUrl: string;
  seasonImageUrl: string | null;
  review: string;
}

/** 선수 등록 요청 DTO (보안상 userId는 서버에서 JWT sub로 추출) */
export interface CreatePlayerRequest {
  spid?: number | null;
  name: string;
  season: string;
  position: PositionCode;
  ovr: number;
  salary: number;
  grade: number;
  nationality: string;
  club: string;
  preferredFoot: string;
  rating: number;
  imageUrl: string;
  seasonImageUrl?: string | null;
  review: string;
}

/** 선수 수정 요청 DTO */
export type UpdatePlayerRequest = CreatePlayerRequest;
