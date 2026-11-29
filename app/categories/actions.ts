"use server";

import { refresh } from "next/cache";
import { deleteCategory, saveCategory } from "@/lib/categories";
import { type CategoryField, parseCategoryInput } from "@/lib/category-input";
import { reclassifyBatch } from "@/lib/process";
import { deniedMessage, isAllowedRequest } from "@/lib/session";

type Failure = { ok: false; message: string };

export type SaveCategoryResult =
  | { ok: true }
  | (Failure & { field?: CategoryField });

export type RemoveCategoryResult = { ok: true } | Failure;

export type ReclassifyResult =
  | {
      ok: true;
      checked: number;
      assigned: number;
      blocked: boolean;
      lastId: number;
      remaining: number;
    }
  | Failure;

const denied: Failure = { ok: false, message: deniedMessage };

// 인자는 클라이언트가 보낸 값이므로 확인한다.
const isId = (value: number) => Number.isSafeInteger(value) && value > 0;

// 대시보드의 추가 모달과 관리 화면이 함께 쓴다. id가 null이면 추가.
export async function submitCategory(
  id: number | null,
  name: string,
  description: string,
): Promise<SaveCategoryResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "카테고리를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  if (id !== null && !isId(id)) return failure;
  const input = parseCategoryInput(name, description);
  if (!input.ok) return input;

  try {
    const result = await saveCategory(id, input.value);
    if (result === "duplicate") {
      return { ok: false, field: "name", message: "이미 있는 이름입니다." };
    }
    refresh();
    return result === "saved"
      ? { ok: true }
      : { ok: false, message: "이미 삭제된 카테고리입니다." };
  } catch (error) {
    console.error("카테고리 저장 실패", error);
    return failure;
  }
}

export async function removeCategory(
  id: number,
): Promise<RemoveCategoryResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "카테고리를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  if (!isId(id)) return failure;

  try {
    await deleteCategory(id);
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("카테고리 삭제 실패", error);
    return failure;
  }
}

// afterId보다 id가 큰 미분류 기사를 한 묶음 처리한다. 처음에는 0.
export async function reclassify(afterId: number): Promise<ReclassifyResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "재분류하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  if (afterId !== 0 && !isId(afterId)) return failure;

  try {
    const result = await reclassifyBatch(afterId);
    refresh();
    return { ok: true, ...result };
  } catch (error) {
    console.error("재분류 실패", error);
    return failure;
  }
}
