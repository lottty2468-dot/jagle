"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type CreateFoodReviewInput = {
  title: string;
  category: string; // purpose
  visitDate?: string;
  location?: string;
  cuisine?: string;
  summary?: string;
  body?: string;
  menu?: { name: string; price: number }[];
  scores?: { taste?: number; service?: number; ambience?: number; revisit?: boolean; oneLiner?: string };
  score?: number; // avg
  html?: string;
};

export async function createDemoItem(input: CreateFoodReviewInput) {
  const session = await getServerSession(authOptions);
  const supabase = createSupabaseServer();

  const avg =
    typeof input.score === "number"
      ? input.score
      : [input.scores?.taste, input.scores?.service, input.scores?.ambience]
          .filter((x): x is number => typeof x === "number")
          .reduce((a, b, _, arr) => (a + b) / arr.length || 0, 0);

  const { error, data } = await supabase
    .from("food_reviews")
    .insert({
      title: input.title,
      purpose: input.category,
      author_email: session?.user?.email ?? null,
      author_name: session?.user?.name ?? null,
      visit_date: input.visitDate ?? null,
      location: input.location ?? null,
      cuisine: input.cuisine ?? null,
      summary: input.summary ?? null,
      body: input.body ?? null,
      menu: input.menu ? JSON.stringify(input.menu) : null,
      scores: input.scores ? JSON.stringify(input.scores) : null,
      score_taste: input.scores?.taste ?? null,
      score_service: input.scores?.service ?? null,
      score_ambience: input.scores?.ambience ?? null,
      score_avg: avg || null,
      revisit: input.scores?.revisit ?? null,
      one_liner: input.scores?.oneLiner ?? null,
      html: input.html ?? null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(`Supabase insert failed: ${error.message}`);
  }

  revalidatePath("/demo");
  return { id: (data as any).id as string };
}

export async function removeDemoItem(id: string) {
  const supabase = createSupabaseServer();
  const { error } = await supabase.from("food_reviews").delete().eq("id", id);
  if (error) return { ok: false };
  revalidatePath("/demo");
  return { ok: true };
}
