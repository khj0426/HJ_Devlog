import type { ComponentType } from 'react';

export type PostMetadata = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updatedAt?: string;
  tags: string[];
  image?: string;
  series?: {
    name: string;
    order: number;
  };
};

export type PostModule = {
  default: ComponentType;
  post: PostMetadata;
};

export const postLoaders = {
  "[짧]SVG를 리액트에서 써보자": () => import('./posts/001.mdx'),
  "2023 7월 회고": () => import('./posts/002.mdx'),
  "2023 9월 회고": () => import('./posts/003.mdx'),
  "2023 상반기를 돌아보며": () => import('./posts/004.mdx'),
  "2023년 8월 회고": () => import('./posts/005.mdx'),
  "2024년 회고": () => import('./posts/006.mdx'),
  "2025 상반기 회고-1탄": () => import('./posts/007.mdx'),
  "노션 클로닝 회고": () => import('./posts/008.mdx'),
  "뒤죽박죽 코드블록 컴포넌트 뜯어 고치기": () => import('./posts/009.mdx'),
  "리액트에서 입력 다루기": () => import('./posts/010.mdx'),
  "명령형 프로그래밍과 선언형 프로그래밍": () => import('./posts/011.mdx'),
  "모던 리액트 11장": () => import('./posts/012.mdx'),
  "모던 리액트 2장": () => import('./posts/013.mdx'),
  "모던 리액트 3장": () => import('./posts/014.mdx'),
  "모던 리액트 4장": () => import('./posts/015.mdx'),
  "모던 리액트 5장": () => import('./posts/016.mdx'),
  "모던 자바스크립트 4,5,6장 정리": () => import('./posts/017.mdx'),
  "반오십의 반절": () => import('./posts/018.mdx'),
  "블로그 글에 OpenGraph이미지 커스텀하기": () => import('./posts/019.mdx'),
  "서버 컴포넌트 이해하기": () => import('./posts/020.mdx'),
  "서버 컴포넌트에서 Blur이미지 처리하기": () => import('./posts/021.mdx'),
  "서버컴포넌트에서의 CSS": () => import('./posts/022.mdx'),
  "서버컴포넌트와 리액트쿼리": () => import('./posts/023.mdx'),
  "웹 개발자가 알아야 할 웹 지표": () => import('./posts/024.mdx'),
  "웹 사이트 보안에 대해 알아보자": () => import('./posts/025.mdx'),
  "유틸리티 타입 정리": () => import('./posts/026.mdx'),
  "이전 커밋으로 되돌리기": () => import('./posts/027.mdx'),
  "이펙티드 타입스크립트 정리-1": () => import('./posts/028.mdx'),
  "자바스크립트의 빌드과정": () => import('./posts/029.mdx'),
  "자바스크립트의 여러 코드 트릭": () => import('./posts/030.mdx'),
  "잘하는 프론트엔드 개발자란": () => import('./posts/031.mdx'),
  "컴포넌트 작성에 대한 고민들 (합성 컴포넌트)": () => import('./posts/032.mdx'),
  "탭간 데이터 공유하기": () => import('./posts/033.mdx'),
  "페이지의 흐름을 제어해보자": () => import('./posts/034.mdx'),
  "프론트엔드 취준생의 2023년 회고": () => import('./posts/035.mdx'),
  "함수형 컴포넌트와 클래스형 컴포넌트": () => import('./posts/036.mdx'),
  "Axios 알아보기": () => import('./posts/037.mdx'),
  "date-fns로 알잘딱 달력 컴포넌트 만들기": () => import('./posts/038.mdx'),
  "ES6의 모듈": () => import('./posts/039.mdx'),
  "GA를 블로그에 녹여보자": () => import('./posts/040.mdx'),
  "HTMLAttributes를 알아보자": () => import('./posts/041.mdx'),
  "Hydration에러 선언적으로 해결하기": () => import('./posts/042.mdx'),
  "isLoading vs isFetching": () => import('./posts/043.mdx'),
  "Next js app route로 블로그 만들기": () => import('./posts/044.mdx'),
  "Next js app Route의 캐싱-DataCache": () => import('./posts/045.mdx'),
  "Next js app Route의 캐싱-RequestMemorization": () => import('./posts/046.mdx'),
  "Next js app Route의 캐싱-RouterCache": () => import('./posts/047.mdx'),
  "Node환경에서의 이벤트 루프": () => import('./posts/048.mdx'),
  "npm install과 npm ci의 차이": () => import('./posts/049.mdx'),
  "react-query 모음집": () => import('./posts/050.mdx'),
  "react-query의 Stale vs Cache 상태": () => import('./posts/051.mdx'),
  "React에서 좋지않은 환경에서의 API요청 처리하기": () => import('./posts/052.mdx'),
  "React의 최고의 관행을 다시 생각해보기": () => import('./posts/053.mdx'),
  "recoil로 URL에 State저장하기": () => import('./posts/054.mdx'),
  "recoil을 이용해 모달을 관리해보자!": () => import('./posts/055.mdx'),
  "RestFul하다는게 무엇일까": () => import('./posts/056.mdx'),
  "Sentry를 잘 쓰기 위한 고민": () => import('./posts/057.mdx'),
  "svg+xml but dangerouslyAllowSVG is disabled에러": () => import('./posts/058.mdx'),
  "tanstackQuery딥다이브-1": () => import('./posts/059.mdx'),
  "TQ로 SSR처리하기": () => import('./posts/060.mdx'),
  "tsconfig path를 린트에 적용하기": () => import('./posts/061.mdx'),
  "useCallback훅 알아보기": () => import('./posts/062.mdx'),
  "Vue.js의 비동기요청과 라이프사이클": () => import('./posts/063.mdx'),
  "Vue와 React의 상태 비교": () => import('./posts/064.mdx'),
  "Webpack으로 SPA설정하기": () => import('./posts/065.mdx'),
  "폴링을 SSE로 바꾸며 배운 것들: Next.js App Route로 안전한 스트림 프록시 만들기": () => import('./posts/066.mdx'),
  "2026년 6~7월 회고": () => import('./posts/068.mdx'),
  "4월 회고": () => import('./posts/069.mdx'),
  "3월 회고": () => import('./posts/070.mdx'),
  "26년의 첫 회고": () => import('./posts/071.mdx'),
  "후일담 (2026상반기)": () => import('./posts/072.mdx'),
  "SPA에서 비동기 목록의 스크롤 복원하기": () => import('./posts/073.mdx'),
  "9월 회고": () => import('./posts/074.mdx'),
  "간략히 한 일 정리 (8월)": () => import('./posts/075.mdx'),
  "fetch에서 request.signal은 뭘까": () => import('./posts/076.mdx'),
  "pnpm store 캐시로 PR 검증 시간 줄이기": () => import('./posts/077.mdx'),
  "10월 회고": () => import('./posts/078.mdx'),
  "11월 회고": () => import('./posts/079.mdx'),
  "입사 2일차의 생각": () => import('./posts/080.mdx'),
  "2026年, 総評": () => import('./posts/081.mdx'),
} as const satisfies Record<string, () => Promise<PostModule>>;

export type PostSlug = keyof typeof postLoaders;
