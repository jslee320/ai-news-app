"use server";

import { refresh } from "next/cache";
import { collectNews } from "@/lib/collect";
import { removeArticle } from "@/lib/delete-article";
import { NotionError } from "@/lib/notion";
import {
  countPending,
  processPendingBatch,
  retryFailedArticle,
} from "@/lib/process";
import { saveArticle } from "@/lib/save-article";
import { deniedMessage, isAllowedRequest } from "@/lib/session";

type Failure = { ok: false; message: string };

export type FetchNewsResult =
  | { ok: true; added: number; failedSources: string[]; pending: number }
  | Failure;

export type ProcessBatchResult =
  | {
      ok: true;
      done: number;
      failed: number;
      blocked: boolean;
      remaining: number;
    }
  | Failure;

export type RetryResult = { ok: true } | Failure;

export type SaveNewsResult = { ok: true } | Failure;

export type DeleteNewsResult = { ok: true } | Failure;

const denied: Failure = { ok: false, message: deniedMessage };

export async function fetchNews(): Promise<FetchNewsResult> {
  if (!(await isAllowedRequest())) return denied;

  try {
    const result = await collectNews();
    const pending = await countPending();
    refresh();
    return { ok: true, ...result, pending };
  } catch (error) {
    console.error("뉴스 저장 실패", error);
    return {
      ok: false,
      message: "뉴스를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}

export async function processBatch(): Promise<ProcessBatchResult> {
  if (!(await isAllowedRequest())) return denied;

  try {
    const result = await processPendingBatch();
    refresh();
    return { ok: true, ...result };
  } catch (error) {
    console.error("번역·요약 실패", error);
    return {
      ok: false,
      message: "번역·요약을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}

export async function retryArticle(id: number): Promise<RetryResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "다시 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  // 인자는 클라이언트가 보낸 값이므로 확인한다.
  if (!Number.isSafeInteger(id)) return failure;

  try {
    const { failed, blocked } = await retryFailedArticle(id);
    refresh();
    return failed > 0 || blocked ? failure : { ok: true };
  } catch (error) {
    console.error(`기사 ${id} 다시 시도 실패`, error);
    return failure;
  }
}

const reconnectMessage =
  "Notion에 연결할 수 없습니다. 토큰과 데이터베이스 연결을 확인해 주세요.";

export async function saveToNotion(id: number): Promise<SaveNewsResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "Notion에 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  // 인자는 클라이언트가 보낸 값이므로 확인한다.
  if (!Number.isSafeInteger(id)) return failure;

  try {
    const result = await saveArticle(id);
    if (result === "unconfigured") {
      return { ok: false, message: reconnectMessage };
    }
    refresh();
    return result === "saved" ? { ok: true } : failure;
  } catch (error) {
    console.error(`기사 ${id} Notion 저장 실패`, error);
    // 401은 토큰 오류, 403·404는 데이터베이스에 연결 권한이 없는 경우다.
    const disconnected =
      error instanceof NotionError && [401, 403, 404].includes(error.status);
    return disconnected ? { ok: false, message: reconnectMessage } : failure;
  }
}

export async function deleteArticle(id: number): Promise<DeleteNewsResult> {
  if (!(await isAllowedRequest())) return denied;

  const failure: Failure = {
    ok: false,
    message: "뉴스를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  };
  // 인자는 클라이언트가 보낸 값이므로 확인한다.
  if (!Number.isSafeInteger(id)) return failure;

  try {
    await removeArticle(id);
    refresh();
    return { ok: true };
  } catch (error) {
    console.error(`기사 ${id} 삭제 실패`, error);
    return failure;
  }
}
