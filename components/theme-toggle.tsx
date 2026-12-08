"use client";

import { THEME_STORAGE_KEY } from "@/lib/theme";
import { focusRing } from "./styles";

// 누를 때마다 다크와 라이트를 바꾼다. 아이콘과 이름은 dark: 변형으로 고르므로
// 서버 렌더링 결과와 달라지지 않는다.
export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // 저장할 수 없어도 이번 화면에서는 바뀐 테마를 유지한다.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-control bg-surface text-foreground hover:bg-background ${focusRing} ${className}`}
    >
      <span className="sr-only dark:hidden">다크 모드로 전환</span>
      <span className="sr-only hidden dark:inline">라이트 모드로 전환</span>
      <MoonIcon className="size-5 dark:hidden" />
      <SunIcon className="hidden size-5 dark:block" />
    </button>
  );
}

function MoonIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function SunIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}
