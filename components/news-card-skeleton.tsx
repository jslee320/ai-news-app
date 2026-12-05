const bar = "rounded bg-border";

// NewsCard의 배치(배지, 제목, 요약, 출처·버튼)를 흉내 낸 자리 표시. 장식이므로 읽지 않는다.
export function NewsCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col gap-3 rounded-xl border border-border bg-surface p-5 motion-reduce:animate-none"
    >
      <div className="h-6 w-20 rounded-full bg-border" />
      <div className="flex flex-col gap-2">
        <div className={`h-5 w-full ${bar}`} />
        <div className={`h-5 w-2/3 ${bar}`} />
      </div>
      <div className="flex flex-col gap-3 py-1">
        <div className={`h-4 w-full ${bar}`} />
        <div className={`h-4 w-full ${bar}`} />
        <div className={`h-4 w-4/5 ${bar}`} />
      </div>
      <div className="mt-auto flex flex-col gap-3 border-t border-border pt-3">
        <div className={`h-4 w-40 ${bar}`} />
        <div className="flex min-h-10 items-center justify-between gap-2">
          <div className={`h-4 w-20 ${bar}`} />
          <div className="h-10 w-28 rounded-lg bg-border" />
        </div>
      </div>
    </div>
  );
}
