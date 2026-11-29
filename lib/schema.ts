// 데이터베이스 테이블 정의 (PRD 7장).
// Drizzle Kit도 이 파일을 읽으므로 "server-only"를 import하지 않는다.
import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  // 분류 기준 힌트
  description: text("description").notNull().default(""),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

export const articleStatus = pgEnum("article_status", [
  "pending",
  "done",
  "failed",
]);

export const articles = pgTable("articles", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  source: text("source").notNull(),
  url: text("url").notNull().unique(),
  originalTitle: text("original_title").notNull(),
  originalExcerpt: text("original_excerpt").notNull().default(""),
  publishedAt: timestamptz("published_at"),
  // 번역·요약 전에는 비어 있다.
  titleKo: text("title_ko"),
  summaryKo: text("summary_ko"),
  // 비어 있으면 '미분류'
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  status: articleStatus("status").notNull().default("pending"),
  // 비어 있지 않으면 Notion에 저장된 기사
  notionPageUrl: text("notion_page_url"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

// 1인용 앱이므로 행은 하나만 둔다.
export const notionConnection = pgTable(
  "notion_connection",
  {
    id: integer("id").primaryKey().default(1),
    // OAuth 클라이언트 등록 정보
    clientId: text("client_id").notNull(),
    encryptedClientSecret: text("encrypted_client_secret"),
    // 토큰은 암호화한 값만 저장한다. 연결 해제 상태면 비어 있다.
    encryptedAccessToken: text("encrypted_access_token"),
    encryptedRefreshToken: text("encrypted_refresh_token"),
    expiresAt: timestamptz("expires_at"),
    notionDatabaseId: text("notion_database_id"),
  },
  (table) => [check("notion_connection_single_row", sql`${table.id} = 1`)],
);
