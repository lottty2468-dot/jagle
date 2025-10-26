"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginClient({ googleEnabled, githubEnabled }: { googleEnabled: boolean; githubEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", { email, name, redirect: false });
    setLoading(false);
    if (res?.ok) {
      window.location.href = "/demo";
    } else {
      setError(res?.error || "로그인에 실패했습니다.");
    }
  }

  return (
    <main className="min-h-dvh p-6 flex flex-col items-center justify-center gap-6">
      <h1 className="text-2xl font-semibold">로그인</h1>
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">이메일</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
            placeholder="you@example.com"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium">이름(옵션)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
            placeholder="홍길동"
          />
        </div>
        <button type="submit" disabled={loading} className="w-full rounded-md bg-black text-white py-2 disabled:opacity-60">
          {loading ? "로그인 중..." : "데모 로그인"}
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </form>

      <div className="text-sm opacity-80">또는</div>

      <div className="w-full max-w-sm grid gap-2">
        {githubEnabled && (
          <button type="button" onClick={() => signIn("github", { callbackUrl: "/demo" })} className="w-full rounded-md border py-2">
            GitHub로 로그인
          </button>
        )}
        <button
          type="button"
          onClick={() => googleEnabled && signIn("google", { callbackUrl: "/demo" })}
          disabled={!googleEnabled}
          className="w-full rounded-md border py-2 disabled:opacity-60"
        >
          Google로 로그인 {googleEnabled ? "" : "(미설정)"}
        </button>
        <p className="text-xs text-center opacity-70">OAuth는 환경변수 설정 시에만 동작합니다.</p>
      </div>
    </main>
  );
}
