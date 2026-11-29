// 뉴스 수집과 저장. 서버에서만 import한다.
import "server-only";
import { db } from "./db";
import { fetchRecentArticles } from "./rss";
import { articles } from "./schema";

export async function collectNews() {
  const { articles: found, failedSources } = await fetchRecentArticles();

  // 같은 URL은 건너뛴다. 돌려받는 행은 새로 저장한 기사뿐이다.
  const inserted = found.length
    ? await db
        .insert(articles)
        .values(found)
        .onConflictDoNothing({ target: articles.url })
        .returning({ id: articles.id })
    : [];

  return { added: inserted.length, failedSources };
}
