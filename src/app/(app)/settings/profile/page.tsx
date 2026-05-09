import Link from "next/link";

import { AvatarUploader } from "@/app/settings/profile/avatar-uploader";
import { ProfileForm } from "@/app/settings/profile/profile-form";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function SettingsProfilePage() {
  const viewer = await requireUser();

  const me = await db.user.findUniqueOrThrow({
    where: { id: viewer.id },
    select: { handle: true, nickname: true, bio: true, image: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Link href={`/u/${me.handle}`} className="text-xs text-muted-foreground hover:underline">
          ← @{me.handle}
        </Link>
        <h1 className="text-xl font-semibold">프로필 편집</h1>
        <p className="text-sm text-muted-foreground">
          프로필 사진과 소개를 바꿀 수 있어요. 핸들(@{me.handle})은 고정입니다.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">프로필 사진</h2>
        <AvatarUploader currentImage={me.image} name={me.nickname ?? me.handle} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">기본 정보</h2>
        <ProfileForm defaultNickname={me.nickname ?? ""} defaultBio={me.bio ?? ""} />
      </section>
    </div>
  );
}
