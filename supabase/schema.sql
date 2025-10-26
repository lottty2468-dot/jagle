-- Enable extension for UUID generation
create extension if not exists pgcrypto;

-- 맛집 리뷰 단일 테이블(간단화: 메뉴/점수는 JSON 포함)
create table if not exists public.food_reviews (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  purpose text not null, -- "맛집리뷰"
  author_email text,
  author_name text,
  visit_date date,
  location text,
  cuisine text, -- 한식/일식/중식/기타
  summary text,
  body text,
  menu jsonb, -- [{ name, price }]
  scores jsonb, -- { taste, service, ambience, revisit, oneLiner }
  score_taste numeric,
  score_service numeric,
  score_ambience numeric,
  score_avg numeric,
  revisit boolean,
  one_liner text,
  html text,
  created_at timestamptz not null default now()
);

-- 인덱스
create index if not exists idx_food_reviews_created_at on public.food_reviews(created_at desc);

