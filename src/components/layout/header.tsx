import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
        <Link href="/feed" className="text-base font-semibold tracking-tight">
          Study With Me
        </Link>
        <nav className="hidden gap-6 text-sm text-muted-foreground sm:flex">
          <Link href="/feed" className="hover:text-foreground">
            피드
          </Link>
          <Link href="/explore" className="hover:text-foreground">
            탐색
          </Link>
          <Link href="/me" className="hover:text-foreground">
            내 프로필
          </Link>
        </nav>
      </div>
    </header>
  );
}
