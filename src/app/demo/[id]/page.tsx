import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseAnon } from "@/lib/supabase";
import CopyHtmlButton from "@/components/copy-html-button";

export default async function DemoDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { id } = await params;
  const supabase = createSupabaseAnon();
  const { data, error } = await supabase
    .from("food_reviews")
    .select("id, title, purpose, location, visit_date, score_avg, html")
    .eq("id", id)
    .single();

  if (error || !data) notFound();

  const html = (data as any).html as string | null;
  const hasHtml = typeof html === "string" && html.length > 0;

  return (
    <main className="min-h-dvh p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/demo" className="text-sm">← 목록으로</Link>
        {hasHtml ? <CopyHtmlButton html={html!} /> : null}
      </div>
      <h1 className="text-xl font-semibold">{(data as any).title}</h1>
      <div className="text-sm opacity-80">
        {(data as any).purpose}
        {(data as any).location ? ` · ${(data as any).location}` : ""}
        {(data as any).visit_date ? ` · ${(data as any).visit_date}` : ""}
      </div>
      {typeof (data as any).score_avg === "number" ? (
        <div className="font-medium">평점: ★ {(data as any).score_avg}</div>
      ) : null}

      {hasHtml ? (
        <article className="prose max-w-none" dangerouslySetInnerHTML={{ __html: html! }} />
      ) : (
        <p className="text-sm opacity-70">(HTML이 없습니다)</p>
      )}
    </main>
  );
}
