"use client";

import { useState } from "react";
import { deleteArticle } from "@/app/dashboard/actions";
import { focusRing } from "./styles";

// 카드 오른쪽 위의 X 버튼 (ui.md 6.5). 삭제되면 화면 갱신으로 카드가 사라진다.
export function DeleteButton({
  articleId,
  title,
}: {
  articleId: number;
  title: string;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setDeleting(true);
    setError(null);
    try {
      const result = await deleteArticle(articleId);
      if (result.ok) return;
      setError(result.message);
    } catch {
      setError("뉴스를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    setDeleting(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={deleting}
        aria-label={`뉴스 삭제: ${title}`}
        title="삭제"
        className={`relative -my-0.5 ml-auto inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted transition-colors hover:border-danger hover:text-danger focus-visible:border-danger focus-visible:text-danger disabled:cursor-not-allowed disabled:opacity-50 after:absolute after:-inset-1.5 ${focusRing}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M3.5 3.5l9 9m0-9l-9 9" />
        </svg>
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
