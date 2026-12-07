import type { CreatePlayerRequest } from "@/types/api";

/** 공식 넥슨 CDN 검증 완료 시즌 배지 목록 */
export interface SeasonOption {
  label: string;
  code: string;
  imageUrl: string;
}

export const SEASON_OPTIONS: SeasonOption[] = [
  {
    label: "ICON TM",
    code: "100",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/icontm.png",
  },
  {
    label: "26 TOTY",
    code: "854",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/26toty.png",
  },
  {
    label: "26 TOTS",
    code: "866",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/26tots.png",
  },
  {
    label: "25 UCL",
    code: "856",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/25ucl.png",
  },
  {
    label: "TK",
    code: "864",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/tk.png",
  },
  {
    label: "UC",
    code: "877",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/uc.png",
  },
  {
    label: "EVO-CU",
    code: "886",
    imageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/evo_cu.png",
  },
];

/** 자주 사용하는 주발 표기 프리셋 */
export const PREFERRED_FOOT_OPTIONS = [
  "양발 (5/5)",
  "오른발 (4/5)",
  "오른발 (3/5)",
  "왼발 (5/4)",
  "왼발 (5/3)",
] as const;

/** 선수 등록 페이지 빠른 입력용 프리셋 (HTTP 200 검증 완료) */
export const QUICK_PLAYER_PRESETS: Array<{
  tag: string;
  data: CreatePlayerRequest;
}> = [
  {
    tag: "TK 손흥민",
    data: {
      spid: 864200104,
      name: "손흥민",
      season: "TK",
      position: "LW",
      ovr: 117,
      salary: 28,
      grade: 5,
      nationality: "대한민국",
      club: "대한민국 국가대표",
      preferredFoot: "양발 (5/5)",
      rating: 5,
      imageUrl: "https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p864200104.png",
      seasonImageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/tk.png",
      review: "양발 감아차기 궤적이 독보적이며 역습 침투 속도가 매우 빠름. 윙어뿐 아니라 투톱 ST로 기용해도 박스 안팎 결정력이 안정적임.",
    },
  },
  {
    tag: "ICON TM 굴리트",
    data: {
      spid: 100214100,
      name: "루드 굴리트",
      season: "ICON TM",
      position: "CM",
      ovr: 121,
      salary: 31,
      grade: 3,
      nationality: "네덜란드",
      club: "AC 밀란",
      preferredFoot: "양발 (5/5)",
      rating: 5,
      imageUrl: "https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p100214100.png",
      seasonImageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/icontm.png",
      review: "FC 온라인 중원의 상징적인 육각형 선수. 피지컬, 제공권, 활동량, 양발 중거리 슛 모두 약점이 없어 어느 포지션에서도 안정적.",
    },
  },
  {
    tag: "26 TOTY 음바페",
    data: {
      spid: 854231747,
      name: "킬리안 음바페",
      season: "26 TOTY",
      position: "ST",
      ovr: 119,
      salary: 29,
      grade: 5,
      nationality: "프랑스",
      club: "레알 마드리드",
      preferredFoot: "오른발 (4/5)",
      rating: 5,
      imageUrl: "https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p854231747.png",
      seasonImageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/26toty.png",
      review: "뒷공간 침투 시 치달 속도가 압도적이며 수비 라인을 무너뜨리는 움직임이 뛰어남.",
    },
  },
  {
    tag: "25 UCL 김민재",
    data: {
      spid: 856237086,
      name: "김민재",
      season: "25 UCL",
      position: "CB",
      ovr: 115,
      salary: 25,
      grade: 6,
      nationality: "대한민국",
      club: "바이에른 뮌헨",
      preferredFoot: "오른발 (4/5)",
      rating: 5,
      imageUrl: "https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p856237086.png",
      seasonImageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/25ucl.png",
      review: "빠른 리커버리 스피드와 강한 대인 몸싸움으로 뒷공간 침투 수비에 강함.",
    },
  },
  {
    tag: "26 TOTS 쿠르투아",
    data: {
      spid: 866192119,
      name: "티보 쿠르투아",
      season: "26 TOTS",
      position: "GK",
      ovr: 115,
      salary: 22,
      grade: 5,
      nationality: "벨기에",
      club: "레알 마드리드",
      preferredFoot: "왼발 (5/3)",
      rating: 5,
      imageUrl: "https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p866192119.png",
      seasonImageUrl: "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/26tots.png",
      review: "199cm 장신에서 나오는 ZD 감아차기 선방 범위가 압도적이며 급여 대비 안정감이 높음.",
    },
  },
];
