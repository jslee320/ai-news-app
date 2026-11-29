// 카테고리 추가·수정·삭제. 서버에서만 import한다.
import "server-only";
import { eq } from "drizzle-orm";
import type { CategoryInput } from "./category-input";
import { db } from "./db";
import { categories } from "./schema";

export type SaveResult = "saved" | "duplicate" | "missing";

// Postgres의 고유 제약 위반. Drizzle은 원래 오류를 cause에 담는다.
function isDuplicate(error: unknown) {
  const { code, cause } = error as { code?: string; cause?: { code?: string } };
  return code === "23505" || cause?.code === "23505";
}

// id가 null이면 추가하고, 아니면 수정한다. 기사는 id로 연결되어 이름을 바꿔도 유지된다.
export async function saveCategory(
  id: number | null,
  input: CategoryInput,
): Promise<SaveResult> {
  try {
    const rows =
      id === null
        ? await db
            .insert(categories)
            .values(input)
            .returning({ id: categories.id })
        : await db
            .update(categories)
            .set(input)
            .where(eq(categories.id, id))
            .returning({ id: categories.id });
    return rows.length > 0 ? "saved" : "missing";
  } catch (error) {
    if (isDuplicate(error)) return "duplicate";
    throw error;
  }
}

// 기사의 categoryId는 외래 키 설정(set null)으로 비워진다.
export async function deleteCategory(id: number) {
  await db.delete(categories).where(eq(categories.id, id));
}
