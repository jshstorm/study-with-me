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
pnpm dlx auth secret           # AUTH_SECRET 자동 생성
# Google OAuth 자격증명은 https://console.cloud.google.com/apis/credentials 에서 발급

# 3. 마이그레이션
pnpm db:migrate

# 4. 개발 서버
pnpm dev
```

## 개발 진행 상황
- **Phase 0**: 스캐폴딩 (Next.js 16 + Prisma 7 + shadcn/base-nova) ✅
- **Phase 1**: 계정/프로필 (Auth.js + Google OAuth + onboarding) ✅
- **Phase 2~6**: [docs/ROADMAP.md](docs/ROADMAP.md) 참고
