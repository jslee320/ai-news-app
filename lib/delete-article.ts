import "server-only";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { articles } from "./schema";

// 행을 완전히 지운다. Notion에 저장한 페이지는 그대로 남는다.
export async function removeArticle(id: number) {
  await db.delete(articles).where(eq(articles.id, id));
}
