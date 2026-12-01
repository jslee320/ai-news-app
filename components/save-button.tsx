"use client";

import { useState } from "react";
import { saveToNotion } from "@/app/dashboard/actions";
import { secondaryButton } from "./styles";

// 저장한 카드의 버튼. 읽을 수 있어야 하므로 흐리게 만들지 않는다.
export function SavedButton() {
  return (
    <button
      type="button"
      disabled
      className="ml-auto inline-flex min-h-10 items-center justify-center rounded-lg border border-success bg-surface px-4 text-sm font-medium text-success"
    >
      ✓ 저장됨
    </button>
  );
}

// 'Notion 저장' (ui.md 6.5). 저장하면 바로 '저장됨'으로 바꾼다.
export function SaveButton({ articleId }: { articleId: number }) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setState("saving");
    setError(null);
    try {
      const result = await saveToNotion(articleId);
      setState(result.ok ? "saved" : "idle");
      if (!result.ok) setError(result.message);
    } catch {
      setState("idle");
      setError("Notion에 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }

  if (state === "saved") return <SavedButton />;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={state === "saving"}
        className={`ml-auto ${secondaryButton}`}
      >
        {state === "saving" ? "저장 중…" : "Notion 저장"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
