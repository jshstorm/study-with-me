import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";

import { CommentDeleteButton } from "./comment-delete-button";
import { CommentForm } from "./comment-form";

export async function CommentSection({
  planId,
  viewerId,
  planOwnerId,
}: {
  planId: string;
  viewerId: string | null;
  planOwnerId: string;
}) {
  const comments = await db.comment.findMany({
    where: { planId },
    orderBy: { createdAt: "asc" },
    take: 200,
    select: {
      id: true,
      content: true,
      createdAt: true,
      userId: true,
      user: { select: { handle: true, nickname: true, image: true } },
    },
  });

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">
        댓글 <span className="ml-1 tabular-nums text-foreground">{comments.length}</span>
      </h2>

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          아직 댓글이 없어요. 응원 한 마디 남겨보세요!
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => {
            const canDelete = viewerId === comment.userId || viewerId === planOwnerId;
            return (
              <li key={comment.id} className="flex items-start gap-3">
                <Link
                  href={comment.user.handle ? `/u/${comment.user.handle}` : "#"}
                  className="shrink-0"
                >
                  <Avatar
                    src={comment.user.image}
                    name={comment.user.nickname ?? comment.user.handle}
                    size={32}
                  />
                </Link>
                <div className="flex flex-1 flex-col gap-0.5 rounded-lg bg-muted/40 px-3 py-2">
                  <div className="flex items-baseline gap-2">
                    <Link
                      href={comment.user.handle ? `/u/${comment.user.handle}` : "#"}
                      className="text-sm font-medium hover:underline"
                    >
                      {comment.user.nickname ?? comment.user.handle ?? "unknown"}
                    </Link>
                    <span className="text-[10px] text-muted-foreground">
                      {formatRelative(comment.createdAt)}
                    </span>
                    {canDelete ? (
                      <CommentDeleteButton commentId={comment.id} className="ml-auto" />
                    ) : null}
                  </div>
                  <p className="whitespace-pre-wrap text-sm">{comment.content}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {viewerId ? (
        <CommentForm planId={planId} />
      ) : (
        <Button
          render={<Link href={`/login?callbackUrl=/plan/${planId}`} />}
          size="sm"
          variant="outline"
        >
          로그인하고 댓글 남기기
        </Button>
      )}
    </section>
  );
}

function formatRelative(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const min = Math.round(diffMs / 60_000);
  if (min < 1) return "방금";
  if (min < 60) return `${min}분 전`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.round(hr / 24);
  if (day < 7) return `${day}일 전`;
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}
