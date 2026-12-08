"use client";

import { useClerk } from "@clerk/nextjs";
import { useEffect } from "react";
import { ThemeToggle } from "./theme-toggle";

export function SignInScreen() {
  const clerk = useClerk();

  // 접속하면 바로 로그인 모달을 연다. 닫은 경우에는 버튼으로 다시 연다.
  useEffect(() => {
    if (clerk.loaded) clerk.openSignIn({ withSignUp: false });
    return () => {
      if (clerk.loaded) clerk.closeSignIn();
    };
  }, [clerk, clerk.loaded]);

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <ThemeToggle className="absolute top-3 right-4 sm:right-6" />
      <h1 className="text-2xl font-semibold">AI 뉴스 편집기</h1>
      <p>로그인해야 사용할 수 있습니다.</p>
      <button
        type="button"
        disabled={!clerk.loaded}
        onClick={() => clerk.openSignIn({ withSignUp: false })}
        className="cursor-pointer rounded-full bg-foreground px-5 py-2 text-background disabled:opacity-50"
      >
        로그인
      </button>
    </main>
  );
}
