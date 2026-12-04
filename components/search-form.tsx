import { useState } from "react";
import { focusRing, primaryButton, secondaryButton } from "./styles";

// 뉴스 키워드 검색 (ui.md 6.7). '검색' 버튼이나 Enter로만 적용한다.
export function SearchForm({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (query: string) => void;
}) {
  const [value, setValue] = useState(query);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value.trim());
      }}
      className="flex items-center gap-2 lg:shrink-0"
    >
      <input
        type="text"
        enterKeyHint="search"
        aria-label="뉴스 검색어"
        placeholder="제목, 요약에서 검색"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={`min-h-10 min-w-0 flex-1 lg:w-56 lg:flex-none rounded-lg border border-control bg-surface px-3 text-base ${focusRing}`}
      />
      {/* '전체' 칩을 선택했을 때와 같은 색 (accent) */}
      <button type="submit" className={`${primaryButton} shrink-0`}>
        검색
      </button>
      {query && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            onSearch("");
          }}
          className={`${secondaryButton} shrink-0`}
        >
          초기화
        </button>
      )}
    </form>
  );
}
