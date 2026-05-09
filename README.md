# Study With Me

공부 인플루언서의 하루 To-do를 따라가며 함께 공부하는 웹 서비스.

## 한 줄 소개
"오늘 이 사람처럼 공부해보자" — 인플루언서가 공유한 오늘의 학습 계획을 학생들이 그대로 따라가며 진행률을 함께 체크하는 소셜 스터디 플랫폼.

## 문서
- [docs/PRODUCT.md](docs/PRODUCT.md) — 서비스 기획서 (아이디어 / 사용자 / 기능 정의)
- [docs/ROADMAP.md](docs/ROADMAP.md) — 단계별 개발 로드맵
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 기술 스택 및 시스템 구조

## 핵심 결정사항
- **스택**: Next.js (App Router) + TypeScript + PostgreSQL
- **MVP 범위**: 핵심 기능 (To-do 공유 / 따라하기 / 진행률 / Follow). DM과 게시물은 v2.
- **플랫폼**: 웹 우선, 모바일 반응형
- **수익 모델**: MVP 단계에서는 보류, 사용자 확보 우선

## 로컬 개발 시작하기

```bash
# 1. Postgres 띄우기 (Docker 필요)
pnpm db:up

# 2. 환경변수 설정 — .env.example 보고 채우기
cp .env.example .env
openssl rand -base64 33        # AUTH_SECRET 으로 사용
# Google OAuth 자격증명은 https://console.cloud.google.com/apis/credentials 에서 발급
# (개발 환경에서는 .env 비워둬도 /login 하단의 "Dev 로그인" 사용 가능)

# 3. 마이그레이션
pnpm db:migrate

# 4. 개발 서버
pnpm dev
```

## 개발 진행 상황
- **Phase 0**: 스캐폴딩 — Next.js 16 + Prisma 7 + Tailwind 4 + shadcn/base-nova ✅
- **Phase 1**: 계정/프로필 — Auth.js v5 + Google OAuth + Dev provider + onboarding + `/u/[handle]` ✅
- **Phase 2**: Plan CRUD — `/plan/new`, `/plan/[id]`, 항목 추가/체크/순서/삭제, 진행률, 공개·비공개 ✅
- **Phase 3**: Clone — "이 plan 따라하기" + 출처 표시 + 따라가기 카운트 ✅
- **Phase 4**: Follow + Feed — 팔로우 토글, `/feed` (팔로잉 plan 시간순), 팔로워/팔로잉 목록 ✅
- **Phase 5**: Explore + Search — 핸들/닉네임 ILIKE 검색, 인기·추천 섹션 ✅
- **Phase 6**: Stats — streak (현재/최장), 누적 학습 시간, 완료 항목 수 ✅
- **Phase 6.5**: Comments — plan별 댓글 + 작성자/owner 삭제 권한 ✅
- **Phase 7**: Notifications — Bell badge, `/notifications`, follow/clone/comment 트리거 ✅
- **Phase 8**: Profile editing — `/settings/profile` 에서 nickname/bio 수정 ✅

## 주요 라우트
| Route | 설명 |
| --- | --- |
| `/` | 랜딩 |
| `/login` | 로그인 (Google + Dev) |
| `/onboarding` | 핸들/닉네임 정하기 (첫 로그인 후) |
| `/feed` | 팔로잉 사람들의 plan 시간순 |
| `/explore` | 검색 + 인기 사용자/plan |
| `/u/[handle]` | 공개 프로필 + stats + plan 목록 |
| `/u/[handle]/followers` `/following` | 팔로워/팔로잉 목록 |
| `/plan/new` | 새 plan 만들기 (오늘 plan 있으면 그쪽으로) |
| `/plan/[id]` | plan 상세 + 항목 에디터 + 댓글 + 따라하기 |
| `/notifications` | 알림 (모두 읽음 액션 포함) |
| `/settings/profile` | 프로필 편집 |
| `/me` | `/u/{내 handle}` 로 redirect |
