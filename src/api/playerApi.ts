import { axiosInstance } from "@/api/axiosInstance";
import type {
  CreatePlayerRequest,
  PlayerResponse,
  PositionFilter,
  UpdatePlayerRequest,
} from "@/types/api";

export interface GetPlayersParams {
  positionGroup?: PositionFilter;
  keyword?: string;
}

/**
 * FC 온라인 선수 CRUD API 호출 모듈.
 * 모든 요청은 axiosInstance 인터셉터를 통해 JWT Bearer 토큰을 자동 포함한다.
 */
export const playerApi = {
  /** 내 스카우트 노트 선수 목록 조회 (최신순, 포지션/검색어 필터 선택) */
  getPlayers: async (params?: GetPlayersParams): Promise<PlayerResponse[]> => {
    const query: Record<string, string> = {};
    if (params?.positionGroup && params.positionGroup !== "ALL") {
      query.positionGroup = params.positionGroup;
    }
    if (params?.keyword && params.keyword.trim().length > 0) {
      query.keyword = params.keyword.trim();
    }
    const { data } = await axiosInstance.get<PlayerResponse[]>(
      "/api/v1/players",
      { params: query }
    );
    return data;
  },

  /** 선수 단건 상세 조회 */
  getPlayer: async (id: string): Promise<PlayerResponse> => {
    const { data } = await axiosInstance.get<PlayerResponse>(
      `/api/v1/players/${id}`
    );
    return data;
  },

  /** 새 선수 등록 */
  createPlayer: async (
    payload: CreatePlayerRequest
  ): Promise<PlayerResponse> => {
    const { data } = await axiosInstance.post<PlayerResponse>(
      "/api/v1/players",
      payload
    );
    return data;
  },

  /** 선수 정보 수정 */
  updatePlayer: async (
    id: string,
    payload: UpdatePlayerRequest
  ): Promise<PlayerResponse> => {
    const { data } = await axiosInstance.put<PlayerResponse>(
      `/api/v1/players/${id}`,
      payload
    );
    return data;
  },

  /** 선수 삭제 */
  deletePlayer: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/api/v1/players/${id}`);
  },
};
