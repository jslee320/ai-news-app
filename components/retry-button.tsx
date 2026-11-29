"use client";

import { useState } from "react";
import { retryArticle } from "@/app/dashboard/actions";

// 처리에 실패한 카드의 '다시 시도' (ui.md 7장). 모양은 부모가 정한다.
export function RetryButton({
  articleId,
  className,
}: {
  articleId: number;
  className: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);
    try {
      const result = await retryArticle(articleId);
      if (!result.ok) setError(result.message);
    } catch {
      setError("다시 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={`ml-auto ${className}`}
      >
        {pending ? "처리 중…" : "다시 시도"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
