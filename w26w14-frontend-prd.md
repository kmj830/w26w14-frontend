# FC Online 스카우트 노트 (Frontend) PRD

## 1. 프로젝트 개요 및 기술 스택
- **목표**: Spring Boot 백엔드 API(`/api/v1/...`)와 통신하여 개인별 FC 온라인 선수 스카우트 목록을 조회·등록·수정·삭제하고, 공식 넥슨 CDN 선수 액션샷/시즌 배지를 렌더링하며, 유튜브 리뷰 및 넥슨 데이터센터 검색을 지원하는 CSR 웹 애플리케이션 구축
- **패키지 매니저 규칙**: `pnpm` 및 `pnpm dlx`만 사용

| 영역 | 기술 스택 | 비고 |
| :--- | :--- | :--- |
| 패키지 매니저 | `pnpm`, `pnpm dlx` | `npm`, `yarn` 미사용 |
| 빌드 / 렌더링 | Vite + React (TypeScript) | 순수 CSR 아키텍처 |
| 라우팅 | React Router v8 (`react-router`) | `ProtectedRoute` 인증 가드 |
| HTTP 클라이언트 | Axios (`axios`) | 요청 Bearer 주입, 응답 401 단일 재발급 큐, 60초 타임아웃 |
| 서버 상태 관리 | TanStack Query (`@tanstack/react-query`) | 목록·상세 캐싱 및 변경 시 캐시 무효화 |
| 클라이언트 상태 | Zustand (`zustand`) | `accessToken`, `refreshToken`, `email` (`sessionStorage`) |
| UI 컴포넌트 | shadcn/ui + Tailwind CSS v4 | 라이트 모드 단일 테마 |
| 배포 환경 | Vercel (프론트) / Render (백엔드) | `vercel.json` SPA 리라이트 + 보안 헤더 |

## 2. 화면 구성 (Routes)
| 경로 | 화면명 | 접근 권한 | 주요 기능 |
| :--- | :--- | :--- | :--- |
| `/login` | 로그인 | 비회원 | 이메일/비밀번호 로그인, 회원가입 이동 |
| `/signup` | 회원가입 | 비회원 | 이메일/비밀번호(6자 이상) 가입 후 로그인 이동 |
| `/` | 선수 목록 | 회원 전용 | 스쿼드 요약, 포지션 필터(전체/FW/MF/DF/GK), 검색, 정렬, 선수 카드 그리드 |
| `/players/new` | 선수 등록 | 회원 전용 | 실시간 카드 미리보기, SPID 액션샷 자동 생성, 프리셋 빠른 입력, 등록 |
| `/players/:id` | 선수 상세 / 수정 | 회원 전용 | 액션샷·스탯·리뷰 조회, 유튜브 리뷰 검색, 넥슨 데이터센터 검색, 인라인 수정, 삭제 확인 모달 |

## 3. 핵심 유즈케이스 (Use Cases)
- **UC-01. 회원가입 및 로그인**: `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`
- **UC-02. 토큰 자동 재발급 및 로그아웃**: Axios 401 인터셉터 `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`
- **UC-03. 내 선수 목록 조회·필터링·검색**: `GET /api/v1/players` + 포지션 대분류 필터/검색/정렬 + 스쿼드 요약 지표
- **UC-04. 새 선수 등록**: `POST /api/v1/players` + SPID 기반 공식 이미지 URL 자동 생성 + 실시간 카드 미리보기
- **UC-05. 선수 상세 조회, 외부 검색, 수정 및 삭제**: `GET/PUT/DELETE /api/v1/players/{id}` + 유튜브 리뷰 검색 + 넥슨 데이터센터 검색 + `AlertDialog` 삭제 확인

## 4. Render 콜드 스타트 대응
- Axios `timeout: 60000` (60초)
- 진행 중인 요청이 3초 이상 지연될 경우 상단 배너로 안내 메시지 표시
