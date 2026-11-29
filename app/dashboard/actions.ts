"use server";

import { auth } from "@clerk/nextjs/server";
import { refresh } from "next/cache";
import { isAllowedUser } from "@/lib/access";
import { collectNews } from "@/lib/collect";

export type FetchNewsResult =
  | { ok: true; added: number; failedSources: string[] }
  | { ok: false; message: string };

export async function fetchNews(): Promise<FetchNewsResult> {
  // Server Action은 직접 호출할 수 있으므로 여기서 다시 확인한다.
  const { userId } = await auth();
  if (!userId || !isAllowedUser(userId)) {
    return { ok: false, message: "허용된 계정으로 다시 로그인해 주세요." };
  }

  try {
    const result = await collectNews();
    refresh();
    return { ok: true, ...result };
  } catch (error) {
    console.error("뉴스 저장 실패", error);
    return {
      ok: false,
      message: "뉴스를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}
