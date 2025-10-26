import { createClient } from "@supabase/supabase-js";

export function createSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createSupabaseAnon() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing SUPABASE_URL or SUPABASE_ANON_KEY");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// 서비스 키가 없으면 anon으로 대체(개발 편의)
export function createSupabaseServer() {
  const url = process.env.SUPABASE_URL;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url) throw new Error("Missing SUPABASE_URL");
  const key = service || anon;
  if (!key) throw new Error("Missing Supabase key (service or anon)");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type FoodReviewRow = {
  id: string;
  title: string;
  purpose: string; // "맛집리뷰"
  author_email: string | null;
  author_name: string | null;
  visit_date: string | null; // ISO date
  location: string | null;
  cuisine: string | null; // 한식/일식/중식/기타
  summary: string | null;
  body: string | null;
  score_taste: number | null;
  score_service: number | null;
  score_ambience: number | null;
  score_avg: number | null;
  revisit: boolean | null;
  one_liner: string | null;
  html: string | null;
  created_at: string;
};
