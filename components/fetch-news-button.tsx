"use client";

import { useState } from "react";
import { fetchNews, processBatch } from "@/app/dashboard/actions";
import { primaryButton } from "./styles";

const notice = "rounded-lg border border-border bg-surface px-4 py-3 text-sm";

type Progress = { handled: number; total: number };

// 도구 줄(children + 버튼)과 그 아래의 진행률·알림 (ui.md 5.1, 7장).
export function FetchNewsToolbar({ children }: { children: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const addError = (message: string) =>
    setErrors((current) => [...current, message]);

  // transition 안에서 부르면 반복이 끝날 때까지 화면이 갱신되지 않으므로 쓰지 않는다.
  async function handleClick() {
    setBusy(true);
    setSummary(null);
    setErrors([]);
    try {
      await fetchAndProcess();
    } catch {
      addError("뉴스를 처리하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setProgress(null);
      setBusy(false);
    }
  }

  async function fetchAndProcess() {
    const fetched = await fetchNews();
    if (!fetched.ok) return addError(fetched.message);

    const { added, failedSources, pending } = fetched;
    // 모든 출처가 실패했을 때 '새 뉴스가 없습니다'라고 하지 않는다.
    if (added > 0) setSummary(`새 뉴스 ${added}건을 가져왔습니다.`);
    else if (failedSources.length === 0) setSummary("새 뉴스가 없습니다.");
    if (failedSources.length > 0) {
      addError(
        `${failedSources.join(", ")}에서 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.`,
      );
    }

    // 이전에 처리하다 남은 기사도 함께 처리한다.
    let remaining = pending;
    let handled = 0;
    let failed = 0;
    while (remaining > 0) {
      setProgress({ handled, total: handled + remaining });
      const batch = await processBatch();
      if (!batch.ok) return addError(batch.message);

      handled += batch.done + batch.failed;
      failed += batch.failed;
      remaining = batch.remaining;
      if (batch.blocked) {
        addError(
          `${remaining}건을 번역·요약하지 못했습니다. 잠시 후 '뉴스 가져오기'를 다시 눌러 주세요.`,
        );
        break;
      }
      // 진전이 없으면 같은 요청을 끝없이 반복하지 않는다.
      if (batch.done + batch.failed === 0) break;
    }
    if (failed > 0) {
      addError(
        `${failed}건의 번역·요약에 실패했습니다. 카드의 '다시 시도'를 눌러 주세요.`,
      );
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {children}
        <button
          type="button"
          onClick={handleClick}
          disabled={busy}
          className={primaryButton}
        >
          {!busy ? "뉴스 가져오기" : progress ? "처리 중…" : "가져오는 중…"}
        </button>
      </div>
      {progress && (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label="번역·요약 진행률"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.handled}
            className="h-2 overflow-hidden rounded-full bg-accent-soft"
          >
            <div
              className="h-full bg-accent"
              style={{ width: `${(progress.handled / progress.total) * 100}%` }}
            />
          </div>
          <p className="text-sm text-muted">
            {progress.handled} / {progress.total}건 처리 중
          </p>
        </div>
      )}
      {summary && (
        <p role="status" className={notice}>
          {summary}
        </p>
      )}
      {errors.map((message) => (
        <p key={message} role="alert" className={`${notice} text-danger`}>
          {message}
        </p>
      ))}
    </>
  );
}
