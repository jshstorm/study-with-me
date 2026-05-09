# Study With Me — 기술 아키텍처

## 1. 기술 스택

### Frontend
- **Next.js 15 (App Router)** — SSR/SEO, 서버 컴포넌트, Server Actions
- **TypeScript** (strict mode)
- **Tailwind CSS** + **shadcn/ui** — 디자인 시스템
- **TanStack Query** — 서버 상태 (캐싱/리페치)
- **Zustand** — 클라이언트 전역 상태 (필요한 경우만)
- **React Hook Form** + **Zod** — 폼 / 검증

### Backend
- **Next.js API Routes / Server Actions** — 별도 백엔드 서버 X (MVP 단계)
- **Prisma** — ORM
- **Zod** — 입력 검증 (frontend와 공유 스키마)

### Data
- **PostgreSQL** (호스팅: **Neon** — 서버리스, 무료 티어)
- **Vercel Blob** 또는 **Cloudflare R2** — 이미지 저장 (avatar)
- **Upstash Redis** — 레이트 리밋 / 캐시 (필요 시점에 도입)

### Infra
- **Vercel** — 호스팅 + Preview 배포
- **GitHub Actions** — Lint / Typecheck / Test CI
- **Sentry** — 에러 모니터링
- **PostHog** — 프로덕트 분석 (가입 → 첫 plan → 첫 follow funnel 등)

### Auth
- **Auth.js (NextAuth v5)** — Google OAuth, 세션 = JWT
- 추후: Email magic link, Kakao

---

## 2. 폴더 구조 (제안)
```
study-with-me/
├── app/                      # Next.js App Router
│   ├── (marketing)/          # 랜딩 / 정적 페이지
│   ├── (app)/                # 로그인 후 영역
│   │   ├── feed/
│   │   ├── explore/
│   │   ├── plan/
│   │   └── u/[handle]/
│   ├── api/                  # API Routes (필요 최소)
│   └── layout.tsx
├── components/
│   ├── ui/                   # shadcn 베이스
│   └── feature/              # plan-card, follow-button 등 도메인 컴포넌트
├── lib/
│   ├── db.ts                 # Prisma client
│   ├── auth.ts               # Auth.js 설정
│   └── validators/           # Zod 스키마
├── server/                   # Server Actions / 도메인 로직
│   ├── plan/
│   ├── follow/
│   └── user/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
└── docs/
```

원칙:
- **server/ 디렉토리에 도메인 로직 집중**. UI는 호출만 한다.
- API Route는 외부 webhook이나 cron 등 진짜 필요한 곳만. 내부 호출은 Server Actions.
- `lib/validators/`의 Zod 스키마는 서버/클라이언트 양쪽이 공유.

---

## 3. 데이터 모델 (초안)

```prisma
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  handle      String   @unique          // @-id, 변경 가능 but 고유
  nickname    String
  bio         String?
  avatarUrl   String?
  createdAt   DateTime @default(now())

  plans       Plan[]
  followedBy  Follow[] @relation("Following")  // 나를 팔로우 하는 사람들
  following   Follow[] @relation("Follower")   // 내가 팔로우 하는 사람들
}

model Follow {
  followerId   String
  followingId  String
  createdAt    DateTime @default(now())

  follower     User @relation("Follower",  fields: [followerId],  references: [id])
  following    User @relation("Following", fields: [followingId], references: [id])

  @@id([followerId, followingId])
  @@index([followingId])
}

model Plan {
  id          String   @id @default(cuid())
  userId      String
  date        DateTime @db.Date            // 하루 단위
  title       String?
  visibility  PlanVisibility @default(PUBLIC)
  sourcePlanId String?                     // 따라하기 출처 (nullable)
  createdAt   DateTime @default(now())

  user        User       @relation(fields: [userId], references: [id])
  source      Plan?      @relation("Clones", fields: [sourcePlanId], references: [id])
  clones      Plan[]     @relation("Clones")
  items       PlanItem[]

  @@unique([userId, date])                 // 한 유저 당 하루 한 개
  @@index([date])
  @@index([sourcePlanId])
}

enum PlanVisibility {
  PUBLIC
  PRIVATE
}

model PlanItem {
  id            String   @id @default(cuid())
  planId        String
  order         Int
  title         String
  subjectTag    String?
  estimatedMin  Int?
  status        ItemStatus @default(PENDING)
  completedAt   DateTime?

  plan          Plan @relation(fields: [planId], references: [id], onDelete: Cascade)

  @@index([planId, order])
}

enum ItemStatus {
  PENDING
  IN_PROGRESS
  DONE
  MISSED
}
```

핵심 결정:
- **Plan은 (user, date) unique** — 하루 한 개. 여러 plan을 만들고 싶으면 추후 "여러 세션" 모델로 확장.
- **따라하기는 단순 복제** — Plan을 통째로 새로 만들고 sourcePlanId만 기록. 원본이 바뀌어도 내 plan은 영향 없음 (의도적).
- **카운터 필드 X** — "N명이 따라하는 중"은 `WHERE sourcePlanId = ? AND date = today` 쿼리. 트래픽이 늘면 캐시 도입.

---

## 4. 인증 / 권한
- **세션**: JWT (Auth.js 기본). 미들웨어에서 보호 라우트 처리.
- **권한 모델**: 단순. 본인 plan만 수정/삭제. 공개 plan은 누구나 따라하기 가능.
- **레이트 리밋**: 따라하기 / follow / plan 생성에 IP+User 기준 (Upstash). 도입 시점은 v1.5.

---

## 5. 따라하기 (Clone) 동작 정의
1. 클라이언트가 `클론(sourcePlanId)` Server Action 호출.
2. 서버:
   - 본인의 오늘 plan이 이미 있으면 confirm (덮어쓸지 / 항목만 추가할지 / 취소).
   - 원본 plan과 모든 PlanItem을 새 row로 복제. `sourcePlanId` 채움.
   - PlanItem.status는 모두 `PENDING`으로 리셋.
3. 응답 후 클라이언트는 새 plan 페이지로 이동.

엣지 케이스:
- 원본이 비공개 → 거부 (미리 노출 안 함).
- 원본 작성자가 자기 자신 → 무의미, 비활성.
- 동시 클론 → unique 제약으로 한 쪽 실패, 사용자에게 명확한 메시지.

---

## 6. 환경 분리
| 환경 | URL | DB | 용도 |
|---|---|---|---|
| Local | localhost:3000 | Docker Postgres | 개발 |
| Preview | `*.vercel.app` (PR) | Neon dev branch | PR 리뷰 |
| Prod | (도메인 미정) | Neon main | 실서비스 |

`.env.local` / `.env.production`로 분리. 시크릿은 Vercel 환경변수.

---

## 7. 단계별 도입 순서 (선택과 집중)
**Phase 0~2에서는 설치 안 함**: TanStack Query (Server Component로 충분), Zustand, Sentry, PostHog, Redis.
**필요해질 때 도입**: 실제로 클라이언트 사이드 캐싱 / 전역 상태 / 모니터링이 필요해진 시점에.

이유: MVP 단계의 가장 큰 적은 "쓰지도 않는 인프라를 미리 깔아둔 것".

---

## 8. 미해결 / 추후 결정
- 도메인 — `.com` / `.kr` / `.app` ?
- 디자인 시스템의 포인트 컬러
- 콘텐츠 신고 / 운영 정책
- 미성년자 가입 정책 (학생 타겟이므로 중요)
- 데이터 보존 정책 (탈퇴 시 plan 처리)
