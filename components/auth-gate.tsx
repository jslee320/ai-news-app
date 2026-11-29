import { SignOutButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { isAllowedUser } from "@/lib/access";
import { SignInScreen } from "./sign-in-screen";

// 보호할 화면은 페이지마다 <Suspense> 안에서 이 컴포넌트로 감싼다.
// 레이아웃은 이동할 때 다시 렌더링되지 않으므로 레이아웃에 두지 않는다.
export async function AuthGate({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();

  if (!userId) return <SignInScreen />;
  if (!isAllowedUser(userId)) return <Forbidden userId={userId} />;

  return (
    <>
      <header className="flex items-center justify-between border-b border-foreground/10 px-6 py-3">
        <span className="font-semibold">AI 뉴스 수집</span>
        <UserButton />
      </header>
      {children}
    </>
  );
}

function Forbidden({ userId }: { userId: string }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">접근할 수 없는 계정입니다</h1>
      {!process.env.ALLOWED_USER_ID?.trim() && (
        <p>
          본인 계정이라면 <code>.env.local</code>의 <code>ALLOWED_USER_ID</code>에
          아래 값을 입력하고 서버를 다시 시작하세요.
          <br />
          <code className="select-all">{userId}</code>
        </p>
      )}
      <SignOutButton>
        <button className="cursor-pointer rounded-full bg-foreground px-5 py-2 text-background">
          로그아웃
        </button>
      </SignOutButton>
    </main>
  );
}
