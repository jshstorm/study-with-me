import { db } from "@/lib/db";

type NotificationType = "FOLLOW" | "CLONE" | "COMMENT";

/**
 * Idempotent-ish notification creator. Caller specifies the recipient,
 * actor, type, and optional plan/comment context. Self-notifications
 * (actor == recipient) are silently dropped — you don't need a bell
 * for your own actions.
 */
export async function createNotification({
  userId,
  actorId,
  type,
  planId,
  commentId,
}: {
  userId: string;
  actorId: string;
  type: NotificationType;
  planId?: string | null;
  commentId?: string | null;
}) {
  if (userId === actorId) return;
  await db.notification.create({
    data: {
      userId,
      actorId,
      type,
      planId: planId ?? null,
      commentId: commentId ?? null,
    },
  });
}

/** Counts unread notifications for the bell badge. */
export async function unreadNotificationCount(userId: string): Promise<number> {
  return db.notification.count({
    where: { userId, readAt: null },
  });
}
