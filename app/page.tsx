import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6 text-center">불러오는 중…</p>}>
      <AuthGate>
        <main className="flex flex-1 flex-col items-center justify-center p-6">
          <p>로그인되었습니다. 뉴스 기능은 다음 단계에서 추가됩니다.</p>
        </main>
      </AuthGate>
    </Suspense>
  );
}
