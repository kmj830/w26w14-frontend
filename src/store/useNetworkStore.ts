import { create } from "zustand";

interface NetworkState {
  isColdStarting: boolean;
  setColdStarting: (value: boolean) => void;
}

/**
 * Render Free 플랜 슬립(콜드 스타트) 지연 안내 배너 표시 상태.
 * 진행 중인 API 요청이 3초 이상 응답하지 않으면 true로 전환된다.
 */
export const useNetworkStore = create<NetworkState>((set) => ({
  isColdStarting: false,
  setColdStarting: (value) => set({ isColdStarting: value }),
}));
