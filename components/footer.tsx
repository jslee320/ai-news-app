// 모든 화면 아래에 두는 푸터 (ui.md 6.8). 내용이 짧아도 mt-auto로 바닥에 붙는다.
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <p className="mx-auto w-full max-w-6xl px-4 py-4 text-center text-sm text-muted break-keep sm:px-6">
        Copyright 2026 AI 뉴스 편집기. Powered by Claude.
      </p>
    </footer>
  );
}
