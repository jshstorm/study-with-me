import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <div className="flex max-w-xl flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          오늘 이 사람처럼
          <br />
          공부해보자.
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          공부 인플루언서의 하루 To-do를 그대로 따라가며 진행률을 함께 체크하는 소셜 스터디 플랫폼.
        </p>
        <div className="flex gap-3">
          <Button render={<Link href="/feed" />}>시작하기</Button>
          <Button variant="outline" render={<Link href="/explore" />}>
            둘러보기
          </Button>
        </div>
      </div>
    </div>
  );
}
