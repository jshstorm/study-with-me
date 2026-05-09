# Study With Me — 개발 로드맵

> 1인 개발 기준 가정. 주 단위는 풀타임 환산이며 사이드 프로젝트일 경우 2~3배.

## 큰 그림
```
Phase 0  파운데이션      → 1주
Phase 1  계정 / 프로필    → 1주
Phase 2  Daily Plan 코어  → 2주
Phase 3  Follow + 따라하기 → 1주
Phase 4  피드 / 탐색      → 1주
Phase 5  마무리 / 베타 출시 → 2주
─────────────────────────────
MVP 합계 ≈ 8주
```

---

## Phase 0 — 파운데이션 (Week 1)
**목표**: "Hello World"가 배포된 상태에서 모든 기반 도구가 작동한다.

- [ ] Next.js 15 (App Router) + TypeScript + Tailwind CSS 초기화
- [ ] ESLint / Prettier / TypeScript strict
- [ ] Prisma + PostgreSQL 연결 (로컬 Docker, 원격 Neon)
- [ ] shadcn/ui 도입, 기본 디자인 토큰(색상/폰트) 결정
- [ ] 기본 레이아웃 (헤더 / 메인 / 모바일 하단 탭)
- [ ] Vercel 배포 파이프라인 + 환경변수 분리 (`dev` / `prod`)
- [ ] GitHub Actions: lint + typecheck CI

**완료 기준**: PR을 머지하면 자동으로 `study-with-me-dev.vercel.app`에 배포된다.

---

## Phase 1 — 계정 / 프로필 (Week 2)
**목표**: 유저가 가입하고 자기 프로필을 가질 수 있다.

- [ ] Auth.js (NextAuth v5) + Google OAuth
- [ ] User 테이블 스키마 (id, email, handle, nickname, bio, avatar_url, created_at)
- [ ] 회원가입 직후 onboarding (handle 선택, 닉네임)
- [ ] 프로필 페이지 `/u/[handle]`
- [ ] 프로필 편집 (닉네임, bio, avatar 업로드 → Vercel Blob)
- [ ] 로그아웃

**완료 기준**: Google로 가입 → handle 정하기 → 내 프로필 페이지가 공개 URL로 보인다.

---

## Phase 2 — Daily Plan 코어 (Week 3-4)
**목표**: 서비스의 본체. To-do plan을 만들고 진행할 수 있다.

### Week 3
- [ ] Plan 스키마 (id, user_id, date, title, visibility, created_at)
- [ ] PlanItem 스키마 (id, plan_id, order, title, subject_tag, estimated_min, status, completed_at)
- [ ] 오늘 plan 생성 / 수정 / 삭제
- [ ] PlanItem CRUD + 드래그 앤 드롭 정렬
- [ ] 본인 plan 보기 페이지 `/plan/[id]`

### Week 4
- [ ] PlanItem 체크/해제 → 진행률 자동 계산
- [ ] 하루 종료 시점 달성률 카드 자동 생성 (cron 또는 lazy 계산)
- [ ] 스트릭 카운트 (연속 plan 작성 일수)
- [ ] 프로필에 최근 plan 목록 노출
- [ ] 모바일 UX 디테일

**완료 기준**: 한 명의 유저가 매일 plan을 만들고 체크하며 자기 진행 기록을 쌓을 수 있다. 이 시점에 "혼자 쓰는 학습 일지"로도 가치가 있어야 한다.

---

## Phase 3 — Follow + 따라하기 (Week 5)
**목표**: 두 명 이상의 유저가 연결된다. 서비스의 차별점이 작동.

- [ ] Follow 스키마 (follower_id, following_id, created_at)
- [ ] Follow / Unfollow API + 프로필 버튼
- [ ] 팔로워 / 팔로잉 목록 페이지
- [ ] **따라하기 (Clone Plan)** 버튼 → 다른 유저의 plan을 내 오늘 plan으로 복제
- [ ] 복제 시 출처(source_plan_id) 기록
- [ ] 원본 plan 화면에 "오늘 N명이 따라하는 중" 표시
- [ ] 원본 plan 항목별 "완료한 사람 N명" 집계

**완료 기준**: 유저 A가 plan 작성 → 유저 B가 follow → B가 A의 plan 따라하기 → A 화면에서 "B 외 N명이 따라가는 중" 보임.

---

## Phase 4 — 피드 / 탐색 (Week 6)
**목표**: 신규 유저가 들어와서 따라갈 만한 사람을 찾을 수 있다.

- [ ] 메인 피드 `/`: 팔로우한 사람들의 오늘 plan (최신순)
- [ ] 탐색 `/explore`: 인기 plan, 신규 유저, 과목 태그별 필터
- [ ] 유저 검색 (handle / 닉네임)
- [ ] 빈 상태 처리 (팔로우 0명일 때 추천)

**완료 기준**: 가입 직후 유저가 검색/탐색으로 멘토를 찾고 follow 한 다음 메인 피드에서 그 사람의 plan을 본다.

---

## Phase 5 — 마무리 / 베타 출시 (Week 7-8)

### Week 7 — 디테일
- [ ] 알림 (인앱): 새 팔로워, 내 plan을 누가 따라함, 따라가는 사람의 완료
- [ ] 통계 대시보드 (간단): 누적 학습 시간, 스트릭, 월별 plan 수
- [ ] 신고 / 차단 (최소 형태)
- [ ] 약관 / 개인정보 처리방침 페이지
- [ ] 메타 태그 / OG 이미지 / favicon

### Week 8 — 출시
- [ ] 모바일 반응형 전체 점검
- [ ] 성능: Lighthouse 90+, 이미지 최적화, DB 인덱스 점검
- [ ] 프로덕션 DB 분리, 백업 설정
- [ ] 에러 모니터링 (Sentry)
- [ ] 분석 (PostHog 또는 Vercel Analytics)
- [ ] **클로즈드 베타 30명 모집 → 피드백 → 정식 오픈**

---

## 출시 이후 (Post-MVP) 우선순위 가설
1. **DM** — 멘토-팔로워 1:1 소통 수요가 가장 높을 것
2. **게시물 (사진/글)** — Plan만으로는 표현이 한정적
3. **좋아요/댓글** — 가벼운 인터랙션
4. **타이머 / 포모도로** — "공부 시간 자동 측정" 수요
5. **그룹 스터디 / 챌린지** — N명이 같은 plan을 함께
6. **수익화** — 멤버십, 프리미엄 plan

→ 베타 사용자 30명 데이터 보고 1번을 v2로 확정할지 재검증.

## Live Radio (별도 트랙)
인플루언서가 단방향 음성 송출, 청취자는 가벼운 리액션. Clubhouse의 단방향 버전. 자세한 기획은 [PRODUCT.md §5.1](PRODUCT.md#51-live-radio-단방향-음성-라디오--v2-별도-트랙).

**진입 조건 (Trigger)**: 인플루언서 풀 ≥ 30명 + DAU 안정 + 인플루언서로부터 라이브 소통 수요가 직접 제기됨.

**기술 옵션 후보**: LiveKit Cloud (1순위) / Agora / Mediasoup 자체 호스팅. 추진 시점에 가격·SDK 성숙도·운영 부담 재평가.

**선결 과제**:
- 모더레이션 정책 (실시간 신고, 강제 종료, 미성년자 보호) 문서화
- 비용 모델 (분당 트래픽, 무료 사용량 한도)
- 다시듣기 / 녹음 정책

→ 위 진입 조건이 충족되기 전에는 어떤 코드도 들이지 않음. 1인 개발 기준 약 4~6주 별도 트랙 예상.

---

## 리스크 & 대응
| 리스크 | 영향 | 대응 |
|---|---|---|
| 인플루언서 = 콘텐츠 공급자가 안 들어옴 | 학생만 있으면 따라갈 plan이 없음 | 초기에는 운영자가 "오늘의 plan" 큐레이션 / 5~10명 인플루언서 사전 섭외 |
| 학생이 따라하기만 하고 자기 plan은 안 만듦 | Creator 풀이 안 자람 | UX에서 "오늘 내 plan 만들기"를 우선 노출, 따라하기는 그 후 |
| Plan 작성이 귀찮아 이탈 | DAU 감소 | 어제 plan 복제 / 템플릿 / 빠른 추가 |
| 학습 데이터의 사적 영역성 | 공개 거부감 | 공개/비공개 토글, 비공개 plan도 스트릭 카운트 |
