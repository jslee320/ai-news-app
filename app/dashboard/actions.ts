"use server";

import { auth } from "@clerk/nextjs/server";
import { refresh } from "next/cache";
import { isAllowedUser } from "@/lib/access";
import { collectNews } from "@/lib/collect";
import {
  countPending,
  processPendingBatch,
  retryFailedArticle,
} from "@/lib/process";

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

const denied: Failure = {
  ok: false,
  message: "허용된 계정으로 다시 로그인해 주세요.",
};

// Server Action은 직접 호출할 수 있으므로 액션마다 다시 확인한다.
async function isAllowed() {
  const { userId } = await auth();
  return !!userId && isAllowedUser(userId);
}

export async function fetchNews(): Promise<FetchNewsResult> {
  if (!(await isAllowed())) return denied;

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
  if (!(await isAllowed())) return denied;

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
  if (!(await isAllowed())) return denied;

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
