const bar = "rounded bg-border";

// NewsCard의 배치(배지, 제목, 출처, 요약, 버튼)를 흉내 낸 자리 표시. 장식이므로 읽지 않는다.
export function NewsCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col rounded-xl border border-border bg-surface p-6 motion-reduce:animate-none"
    >
      <div className="h-6 w-20 rounded-full bg-border" />
      <div className="mt-4 flex flex-col gap-2">
        <div className={`h-5 w-full ${bar}`} />
        <div className={`h-5 w-2/3 ${bar}`} />
      </div>
      <div className={`mt-3 h-4 w-40 ${bar}`} />
      <div className="mt-5 flex flex-col gap-3">
        <div className={`h-4 w-full ${bar}`} />
        <div className={`h-4 w-full ${bar}`} />
        <div className={`h-4 w-4/5 ${bar}`} />
      </div>
      <div className="mt-auto pt-5">
        <div className="flex min-h-10 items-center justify-between gap-2 border-t border-border pt-4">
          <div className={`h-4 w-20 ${bar}`} />
          <div className="h-10 w-28 rounded-lg bg-border" />
        </div>
      </div>
    </div>
  );
}
