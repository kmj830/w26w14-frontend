import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { playerApi, type GetPlayersParams } from "@/api/playerApi";
import type { CreatePlayerRequest, UpdatePlayerRequest } from "@/types/api";

/** TanStack Query 캐시 키 팩토리 */
export const playerKeys = {
  all: ["players"] as const,
  lists: () => ["players", "list"] as const,
  list: (params?: GetPlayersParams) => ["players", "list", params ?? {}] as const,
  detail: (id: string) => ["players", "detail", id] as const,
};

/** 선수 목록 조회 훅 */
export function usePlayers(params?: GetPlayersParams) {
  return useQuery({
    queryKey: playerKeys.list(params),
    queryFn: () => playerApi.getPlayers(params),
    staleTime: 1000 * 60 * 2,
  });
}

/** 선수 상세 조회 훅 */
export function usePlayer(id: string | undefined) {
  return useQuery({
    queryKey: playerKeys.detail(id ?? ""),
    queryFn: () => playerApi.getPlayer(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
}

/** 선수 등록 뮤테이션 훅 (성공 시 목록 캐시 무효화) */
export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePlayerRequest) =>
      playerApi.createPlayer(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: playerKeys.all });
    },
  });
}

/** 선수 수정 뮤테이션 훅 (성공 시 목록 및 상세 캐시 무효화) */
export function useUpdatePlayer(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePlayerRequest) =>
      playerApi.updatePlayer(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(playerKeys.detail(id), updated);
      queryClient.invalidateQueries({ queryKey: playerKeys.all });
    },
  });
}

/** 선수 삭제 뮤테이션 훅 (성공 시 목록 캐시 무효화 및 상세 캐시 제거) */
export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => playerApi.deletePlayer(id),
    onSuccess: (_data, deletedId) => {
      // 삭제 직후 아직 언마운트되지 않은 상세 페이지가 404 재요청하지 않도록 list 키만 무효화한다.
      queryClient.removeQueries({ queryKey: playerKeys.detail(deletedId) });
      queryClient.invalidateQueries({ queryKey: playerKeys.lists() });
    },
  });
}
