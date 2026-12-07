# FC Online 스카우트 노트 - Frontend

웹서버프로그래밍 Term Project 프론트엔드 CSR 웹 애플리케이션입니다.  
Spring Boot 백엔드 API(`/api/v1/...`)와 통신하여 개인별 FC 온라인 선수 스카우트 노트를 관리하고 공식 액션샷 이미지·시즌 배지를 표시하며, 유튜브 리뷰 및 넥슨 데이터센터 검색 기능을 제공합니다.

## 기술 스택

- **Package Manager**: `pnpm`
- **Build / UI**: Vite + React 19 + TypeScript (CSR)
- **Routing**: React Router v8 (`react-router`)
- **HTTP Client**: Axios (Bearer 토큰 자동 주입, `401` 토큰 자동 재발급, 콜드 스타트 감지)
- **Server State**: TanStack Query (`@tanstack/react-query`)
- **Client State**: Zustand (`zustand`, `sessionStorage` 영속화)
- **Styling / Components**: Tailwind CSS v4 + shadcn/ui (라이트 모드 단일 테마)
- **Deploy**: Vercel (`vercel.json` SPA 리라이트 및 보안 헤더)

## 환경 변수

`.env.example`을 복사해 `.env.local`을 생성하고 백엔드 주소를 지정합니다.

```env
VITE_API_BASE_URL=http://localhost:8080
```

Vercel 배포 시 Environment Variables에 Render 백엔드 URL(`https://<서비스명>.onrender.com`, 끝 슬래시 제외)을 등록하고 Redeploy합니다.

## 실행 및 빌드

```bash
pnpm install
pnpm dev
pnpm build
```
