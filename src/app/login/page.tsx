import { auth, signIn, signOut } from "@/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">ログイン</h1>
        <p className="mb-6 text-sm text-zinc-500">
          早稲田大学のメールアドレス（@waseda.jp など）でログインしてください
        </p>

        {error === "AccessDenied" && (
          <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm font-medium text-[#8e1728]">
            早稲田大学のメールアドレス以外はログインできません。
          </p>
        )}

        {session?.user ? (
          <div className="space-y-4">
            <p className="text-sm text-zinc-700">
              ログイン中：
              <span className="font-bold">{session.user.email}</span>
            </p>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="w-full rounded-full border border-neutral-300 py-3 font-bold text-zinc-700 hover:bg-neutral-100"
              >
                ログアウト
              </button>
            </form>
          </div>
        ) : (
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="w-full rounded-full bg-[#8e1728] py-3 font-bold text-white hover:bg-[#6f1422]"
            >
              早稲田メール（Google）でログイン
            </button>
          </form>
        )}
      </div>
    </main>
  );
}