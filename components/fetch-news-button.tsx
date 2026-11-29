"use client";

import { useState, useTransition } from "react";
import { type FetchNewsResult, fetchNews } from "@/app/dashboard/actions";
import { primaryButton } from "./styles";

const notice = "rounded-lg border border-border bg-surface px-4 py-3 text-sm";

// 도구 줄(children + 버튼)과 그 아래의 알림 (ui.md 5.1, 7장).
export function FetchNewsToolbar({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState<FetchNewsResult | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      try {
        setResult(await fetchNews());
      } catch {
        setResult({
          ok: false,
          message: "뉴스를 가져오지 못했습니다. 다시 시도해 주세요.",
        });
      }
    });
  }

  const failed = result?.ok ? result.failedSources : [];
  // 모든 출처가 실패했을 때 '새 뉴스가 없습니다'라고 하지 않는다.
  const summary =
    result?.ok && (result.added > 0 || failed.length === 0)
      ? result.added > 0
        ? `새 뉴스 ${result.added}건을 가져왔습니다.`
        : "새 뉴스가 없습니다."
      : null;
  const error =
    result && !result.ok
      ? result.message
      : failed.length > 0
        ? `${failed.join(", ")}에서 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.`
        : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {children}
        <button
          type="button"
          onClick={handleClick}
          disabled={pending}
          className={primaryButton}
        >
          {pending ? "가져오는 중…" : "뉴스 가져오기"}
        </button>
      </div>
      {summary && (
        <p role="status" className={notice}>
          {summary}
        </p>
      )}
      {error && (
        <p role="alert" className={`${notice} text-danger`}>
          {error}
        </p>
      )}
    </>
  );
}
