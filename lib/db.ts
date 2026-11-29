// Neon 데이터베이스 연결. 서버에서만 import한다.
import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL 환경 변수가 설정되어 있지 않습니다.");
}

export const db = drizzle({ client: neon(databaseUrl) });
