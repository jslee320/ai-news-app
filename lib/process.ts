// 저장한 기사의 번역·요약·분류 처리. 서버에서만 import한다.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { db } from "./db";
import { articles, categories } from "./schema";
import { DEFAULT_MODEL, type SourceArticle, summarizeBatch } from "./summarize";

// 서버 실행 시간 제한을 넘지 않도록 한 번에 처리하는 수
const BATCH_SIZE = 5;

const sourceColumns = {
  id: articles.id,
  originalTitle: articles.originalTitle,
  originalExcerpt: articles.originalExcerpt,
};

function createClient() {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new Error("CLAUDE_API_KEY 환경 변수가 설정되어 있지 않습니다.");
  }
  return new Anthropic({ apiKey, timeout: 60_000 });
}

export async function countPending() {
  return db.$count(articles, eq(articles.status, "pending"));
}

// 처리하고 저장한다. blocked는 pending으로 남긴 기사가 있어 멈춰야 한다는 뜻이다.
async function summarizeAndSave(targets: SourceArticle[]) {
  if (targets.length === 0) return { done: 0, failed: 0, blocked: false };

  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .orderBy(asc(categories.createdAt), asc(categories.id));
  const outcomes = await summarizeBatch(
    createClient(),
    process.env.CLAUDE_MODEL || DEFAULT_MODEL,
    targets,
    categoryRows,
  );

  await Promise.all(
    outcomes.map((outcome) => {
      if (outcome.status !== "done") {
        console.error(`기사 ${outcome.id} 처리 실패`, outcome.error);
      }
      if (outcome.status === "pending") return null;
      return (
        db
          .update(articles)
          .set(
            outcome.status === "done"
              ? { ...outcome.summary, status: "done" }
              : { status: "failed" },
          )
          // 이미 완료된 결과는 덮지 않는다.
          .where(and(eq(articles.id, outcome.id), ne(articles.status, "done")))
      );
    }),
  );

  const count = (status: string) =>
    outcomes.filter((outcome) => outcome.status === status).length;
  return {
    done: count("done"),
    failed: count("failed"),
    blocked: count("pending") > 0,
  };
}

export async function processPendingBatch() {
  const targets = await db
    .select(sourceColumns)
    .from(articles)
    .where(eq(articles.status, "pending"))
    .orderBy(
      sql`${articles.publishedAt} desc nulls last`,
      sql`${articles.id} desc`,
    )
    .limit(BATCH_SIZE);

  const result = await summarizeAndSave(targets);
  return { ...result, remaining: await countPending() };
}

export async function retryFailedArticle(id: number) {
  const targets = await db
    .select(sourceColumns)
    .from(articles)
    .where(and(eq(articles.id, id), eq(articles.status, "failed")));
  return summarizeAndSave(targets);
}
