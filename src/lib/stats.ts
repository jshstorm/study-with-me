import { startOfDay } from "@/lib/plans";

/**
 * Computes the current and longest consecutive-day streaks from a list of
 * plan dates. "Current" allows a 1-day grace: if there's no plan today but
 * there was one yesterday, the streak is still active counting from yesterday.
 *
 * Dates are normalized to UTC midnight before comparison so timezone shifts
 * don't accidentally split a streak.
 */
export function computeStreaks(
  dates: Date[],
  now: Date = new Date(),
): { current: number; longest: number } {
  if (dates.length === 0) return { current: 0, longest: 0 };

  // Dedup + normalize + sort ascending.
  const days = Array.from(new Set(dates.map((d) => startOfDay(d).getTime()))).sort((a, b) => a - b);

  // Longest run.
  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    const gap = (days[i]! - days[i - 1]!) / 86_400_000;
    if (gap === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (gap > 1) {
      run = 1;
    }
  }

  // Current run from today (or yesterday if no plan today).
  const today = startOfDay(now).getTime();
  const last = days[days.length - 1]!;
  const lagDays = (today - last) / 86_400_000;

  let current = 0;
  if (lagDays === 0 || lagDays === 1) {
    current = 1;
    for (let i = days.length - 2; i >= 0; i--) {
      const gap = (days[i + 1]! - days[i]!) / 86_400_000;
      if (gap === 1) current += 1;
      else break;
    }
  }

  return { current, longest };
}

/** Formats minutes into "12시간 30분" / "30분" / "0분". */
export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}분`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (rem === 0) return `${h}시간`;
  return `${h}시간 ${rem}분`;
}
