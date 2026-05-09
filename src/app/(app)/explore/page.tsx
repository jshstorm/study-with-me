import { auth } from "@/auth";
import { PlanCard } from "@/components/plan/plan-card";
import { SearchBar } from "@/components/search-bar";
import { UserRow } from "@/components/user-row";
import { db } from "@/lib/db";

const RECENT_DAYS = 30;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim().slice(0, 80);

  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  if (query) {
    return <SearchResults query={query} viewerId={viewerId} />;
  }
  return <Recommendations viewerId={viewerId} />;
}

// ─── Search ──────────────────────────────────────────────────────────────────

async function SearchResults({ query, viewerId }: { query: string; viewerId: string | null }) {
  // Search by handle OR nickname (case-insensitive). Exclude users without a
  // handle (those are mid-onboarding). Cap at 50.
  const users = await db.user.findMany({
    where: {
      handle: { not: null },
      OR: [
        { handle: { contains: query, mode: "insensitive" } },
        { nickname: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      handle: true,
      nickname: true,
      bio: true,
      image: true,
    },
  });

  const viewerFollowing = await loadViewerFollowingSet(
    viewerId,
    users.map((u) => u.id),
  );

  return (
    <div className="flex flex-col gap-4">
      <SearchBar defaultValue={query} />
      <h1 className="text-sm text-muted-foreground">
        검색 결과 <span className="font-medium text-foreground">{users.length}</span>건 · “{query}”
      </h1>
      {users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          일치하는 사용자가 없어요.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              viewerId={viewerId}
              isFollowing={viewerFollowing.has(user.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Recommendations ────────────────────────────────────────────────────────

async function Recommendations({ viewerId }: { viewerId: string | null }) {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - RECENT_DAYS);

  const [popularUsers, popularPlans, recentPlans] = await Promise.all([
    db.user.findMany({
      where: {
        handle: { not: null },
        ...(viewerId ? { id: { not: viewerId } } : {}),
      },
      orderBy: [{ followedBy: { _count: "desc" } }, { createdAt: "desc" }],
      take: 8,
      select: {
        id: true,
        handle: true,
        nickname: true,
        bio: true,
        image: true,
      },
    }),
    db.plan.findMany({
      where: {
        visibility: "PUBLIC",
        createdAt: { gte: since },
      },
      orderBy: [{ clones: { _count: "desc" } }, { createdAt: "desc" }],
      take: 6,
      select: {
        id: true,
        title: true,
        date: true,
        visibility: true,
        sourcePlanId: true,
        items: { select: { status: true } },
        user: { select: { handle: true, nickname: true, image: true } },
        _count: { select: { clones: true } },
      },
    }),
    db.plan.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        title: true,
        date: true,
        visibility: true,
        sourcePlanId: true,
        items: { select: { status: true } },
        user: { select: { handle: true, nickname: true, image: true } },
        _count: { select: { clones: true } },
      },
    }),
  ]);

  const userIds = popularUsers.map((u) => u.id);
  const viewerFollowing = await loadViewerFollowingSet(viewerId, userIds);

  return (
    <div className="flex flex-col gap-6">
      <SearchBar />

      <Section title="이번 달 인기 plan" caption={`따라하기 수 기준 (지난 ${RECENT_DAYS}일)`}>
        {popularPlans.length === 0 ? (
          <EmptyHint>아직 데이터가 충분하지 않아요. 첫 사용자가 되어보세요!</EmptyHint>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {popularPlans.map((plan) => (
              <li key={plan.id}>
                <PlanCard plan={plan} showAuthor />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="추천 사용자" caption="팔로워 수가 많은 사람들">
        {popularUsers.length === 0 ? (
          <EmptyHint>아직 다른 사용자가 없어요.</EmptyHint>
        ) : (
          <ul className="flex flex-col gap-2">
            {popularUsers.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                viewerId={viewerId}
                isFollowing={viewerFollowing.has(user.id)}
              />
            ))}
          </ul>
        )}
      </Section>

      <Section title="새로 올라온 plan" caption="최근 생성된 공개 plan">
        {recentPlans.length === 0 ? (
          <EmptyHint>아직 공개된 plan이 없어요.</EmptyHint>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {recentPlans.map((plan) => (
              <li key={plan.id}>
                <PlanCard plan={plan} showAuthor />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium">{title}</h2>
        {caption ? <span className="text-xs text-muted-foreground">{caption}</span> : null}
      </div>
      {children}
    </section>
  );
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

async function loadViewerFollowingSet(viewerId: string | null, userIds: string[]) {
  if (!viewerId || userIds.length === 0) return new Set<string>();
  const follows = await db.follow.findMany({
    where: { followerId: viewerId, followingId: { in: userIds } },
    select: { followingId: true },
  });
  return new Set(follows.map((f) => f.followingId));
}
