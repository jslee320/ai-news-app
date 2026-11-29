"use client";

import { useState } from "react";
import { reclassify, removeCategory } from "@/app/categories/actions";
import type { CategoryRow } from "@/lib/news";
import { CategoryDialog } from "./category-dialog";
import {
  categoryColor,
  dangerButton,
  primaryButton,
  secondaryButton,
} from "./styles";

const notice = "rounded-lg border border-border bg-surface px-4 py-3 text-sm";

type Progress = { handled: number; total: number };

// 카테고리 관리 (ui.md 5.2).
export function CategoryManager({
  categories,
  uncategorized,
}: {
  categories: CategoryRow[];
  uncategorized: number;
}) {
  // null은 닫힘, "new"는 추가, 그 밖에는 수정할 카테고리
  const [editing, setEditing] = useState<CategoryRow | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // transition 안에서 부르면 반복이 끝날 때까지 화면이 갱신되지 않으므로 쓰지 않는다.
  async function run(task: () => Promise<void>, failure: string) {
    setBusy(true);
    setStatus(null);
    setError(null);
    try {
      await task();
    } catch {
      setError(failure);
    } finally {
      setProgress(null);
      setBusy(false);
    }
  }

  function handleDelete({ id, name }: CategoryRow) {
    const message = `'${name}' 카테고리를 삭제할까요?\n이 카테고리의 뉴스는 '미분류'가 됩니다.`;
    if (!window.confirm(message)) return;

    run(async () => {
      const result = await removeCategory(id);
      if (!result.ok) setError(result.message);
    }, "카테고리를 삭제하지 못했습니다. 다시 시도해 주세요.");
  }

  function handleReclassify() {
    run(async () => {
      let afterId = 0;
      let handled = 0;
      let assigned = 0;
      let remaining = uncategorized;
      while (remaining > 0) {
        setProgress({ handled, total: handled + remaining });
        const batch = await reclassify(afterId);
        if (!batch.ok) return setError(batch.message);

        assigned += batch.assigned;
        if (batch.blocked) {
          setError(
            "일부 기사를 재분류하지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
          break;
        }
        handled += batch.checked;
        afterId = batch.lastId;
        remaining = batch.remaining;
      }
      setStatus(`${assigned}건에 카테고리를 지정했습니다.`);
    }, "재분류하지 못했습니다. 다시 시도해 주세요.");
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">카테고리 관리</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReclassify}
            disabled={busy || uncategorized === 0 || categories.length === 0}
            className={secondaryButton}
          >
            {progress ? "재분류 중…" : `미분류 재분류 (${uncategorized}건)`}
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setEditing("new")}
            disabled={busy}
            className={primaryButton}
          >
            카테고리 추가
          </button>
        </div>
      </div>

      {progress && (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label="재분류 진행률"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.handled}
            className="h-2 overflow-hidden rounded-full bg-accent-soft"
          >
            <div
              className="h-full bg-accent"
              style={{ width: `${(progress.handled / progress.total) * 100}%` }}
            />
          </div>
          <p className="text-sm text-muted">
            {progress.handled} / {progress.total}건 처리 중
          </p>
        </div>
      )}
      {status && (
        <p role="status" className={notice}>
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className={`${notice} text-danger`}>
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="py-16 text-center break-keep text-muted">
          카테고리가 없습니다. 카테고리를 먼저 추가해 주세요.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center gap-3 p-4"
            >
              <span
                className={`${categoryColor(category.id)} rounded-full bg-(--category-soft) px-2.5 py-1 text-xs font-medium text-(--category)`}
              >
                {category.name}
              </span>
              <p className="min-w-40 flex-1 text-sm break-keep wrap-anywhere text-muted">
                {category.description || "설명 없음"}
              </p>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`${category.name} 수정`}
                  onClick={() => setEditing(category)}
                  disabled={busy}
                  className={secondaryButton}
                >
                  수정
                </button>
                <button
                  type="button"
                  aria-label={`${category.name} 삭제`}
                  onClick={() => handleDelete(category)}
                  disabled={busy}
                  className={dangerButton}
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <CategoryDialog
          category={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
