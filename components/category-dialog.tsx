"use client";

import { useEffect, useId, useRef, useState } from "react";
import { submitCategory } from "@/app/categories/actions";
import {
  type CategoryField,
  DESCRIPTION_MAX,
  NAME_MAX,
} from "@/lib/category-input";
import type { CategoryRow } from "@/lib/news";
import { focusRing, primaryButton, secondaryButton } from "./styles";

const input = `w-full rounded-lg border border-control bg-surface px-3 py-2 text-base ${focusRing}`;

type Failure = { message: string; field?: CategoryField };

// 카테고리 추가·수정 모달 (ui.md 6.4). category가 있으면 수정한다.
// 열 때 마운트하고, 닫히면 onClose로 부모가 없앤다.
export function CategoryDialog({
  category,
  onClose,
}: {
  category?: CategoryRow;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  // close()로 닫아야 열었던 버튼으로 포커스가 돌아간다.
  const close = () => ref.current?.close();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(true);
    setFailure(null);
    try {
      const result = await submitCategory(
        category?.id ?? null,
        String(data.get("name")),
        String(data.get("description")),
      );
      if (result.ok) close();
      else setFailure(result);
    } catch {
      setFailure({ message: "저장하지 못했습니다. 다시 시도해 주세요." });
    } finally {
      setSaving(false);
    }
  }

  const errorFor = (field?: CategoryField) =>
    failure && failure.field === field ? (
      <p role="alert" className="text-sm text-danger">
        {failure.message}
      </p>
    ) : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/50"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {category ? "카테고리 수정" : "카테고리 추가"}
        </h2>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-name`} className="text-sm font-medium">
            이름
          </label>
          <input
            id={`${id}-name`}
            name="name"
            defaultValue={category?.name}
            maxLength={NAME_MAX}
            required
            autoComplete="off"
            className={input}
          />
          {errorFor("name")}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-description`} className="text-sm font-medium">
            설명 (분류 기준)
          </label>
          <textarea
            id={`${id}-description`}
            name="description"
            defaultValue={category?.description}
            maxLength={DESCRIPTION_MAX}
            rows={3}
            className={input}
          />
          {errorFor("description")}
          <p className="text-sm text-muted">AI가 분류할 때 참고합니다.</p>
        </div>
        {errorFor(undefined)}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} className={secondaryButton}>
            취소
          </button>
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? "저장 중…" : category ? "저장" : "추가"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
