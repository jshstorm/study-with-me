import Link from "next/link";

import { ProfileForm } from "@/app/settings/profile/profile-form";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function SettingsProfilePage() {
  const viewer = await requireUser();

  const me = await db.user.findUniqueOrThrow({
    where: { id: viewer.id },
    select: { handle: true, nickname: true, bio: true },
  });

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Link href={`/u/${me.handle}`} className="text-xs text-muted-foreground hover:underline">
          ← @{me.handle}
        </Link>
        <h1 className="text-xl font-semibold">프로필 편집</h1>
        <p className="text-sm text-muted-foreground">
          닉네임과 한 줄 소개를 바꿀 수 있어요. 핸들(@{me.handle})은 고정입니다.
        </p>
      </header>

      <ProfileForm defaultNickname={me.nickname ?? ""} defaultBio={me.bio ?? ""} />
    </div>
  );
}
