"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/feed", label: "피드", icon: Home },
  { href: "/explore", label: "탐색", icon: Compass },
  { href: "/plan/new", label: "Plan", icon: Plus },
  { href: "/me", label: "프로필", icon: User },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-30 border-t border-border bg-background sm:hidden">
      <ul className="mx-auto flex h-14 w-full max-w-3xl items-stretch justify-around">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-0.5 text-xs",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
