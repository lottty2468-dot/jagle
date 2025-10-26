import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SignOutButton } from "@/components/signout-button";
import DemoList from "@/components/demo-list";
import { createSupabaseAnon } from "@/lib/supabase";

export default async function DemoPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const supabase = createSupabaseAnon();
  const { data } = await supabase
    .from("food_reviews")
    .select("id, title, purpose, location, visit_date, score_avg")
    .order("created_at", { ascending: false });

  const items = (data || []).map((r: any) => ({
    id: r.id as string,
    title: r.title as string,
    category: r.purpose as string,
    location: r.location ?? null,
    visitDate: r.visit_date ?? null,
    score: r.score_avg != null ? Number(r.score_avg) : null,
  }));

  return (
    <main className="min-h-dvh p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">데모 목록</h1>
          <p className="text-sm opacity-80">
            환영합니다{session.user?.name ? `, ${session.user?.name}` : ""}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/demo/write"
            className="rounded-md border px-3 py-1.5 text-sm"
          >
            새 리뷰 작성
          </Link>
          <SignOutButton />
        </div>
      </header>

      <DemoList initial={items} />
    </main>
  );
}
