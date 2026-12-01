import { focusRing, secondaryButton } from "./styles";

const numberButton = `min-h-10 min-w-10 cursor-pointer rounded-lg border border-control bg-surface px-2 text-sm font-medium aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground ${focusRing}`;

// 카드 목록 아래의 페이지 이동 (ui.md 6.6)
export function Pagination({
  page,
  pageCount,
  numbers,
  onChange,
}: {
  page: number;
  pageCount: number;
  numbers: number[];
  onChange: (page: number) => void;
}) {
  return (
    <nav
      aria-label="페이지"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={secondaryButton}
      >
        이전
      </button>
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`${number}페이지`}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
          className={numberButton}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className={secondaryButton}
      >
        다음
      </button>
    </nav>
  );
}
