"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

/**
 * Marks every unread notification of the viewer as read. Returns void so
 * the function can be passed directly as a `<form action={…}>` handler.
 */
export async function markAllNotificationsRead(): Promise<void> {
  const viewer = await requireUser();
  await db.notification.updateMany({
    where: { userId: viewer.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/notifications");
  // Bell badge in the layout depends on the unread count too.
  revalidatePath("/", "layout");
}
