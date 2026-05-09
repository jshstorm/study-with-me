import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

/**
 * Plain GET form — submitting navigates to /explore?q=... so the URL
 * is shareable and shows up in browser history. No client JS required.
 */
export function SearchBar({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/explore" method="GET" className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        name="q"
        type="search"
        defaultValue={defaultValue ?? ""}
        placeholder="핸들 또는 닉네임으로 검색…"
        className="pl-9"
        aria-label="사용자 검색"
      />
    </form>
  );
}
