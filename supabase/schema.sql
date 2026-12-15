-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create extension if not exists pgcrypto;

create table if not exists public.roasts (
  id           uuid primary key default gen_random_uuid(),
  user_id      text not null,            -- Google account id (NextAuth token.sub)
  user_email   text,
  file_name    text,                     -- original PDF name, if the resume was uploaded
  resume_text  text not null,
  score        integer not null check (score between 0 and 100),
  headline     text not null,
  roast        text not null,
  strengths    jsonb not null default '[]'::jsonb,
  weaknesses   jsonb not null default '[]'::jsonb,
  suggestions  jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists roasts_user_created_idx on public.roasts (user_id, created_at desc);

-- Lock the table: the browser can never read it directly. Only our server, which uses the
-- service_role key, can read and write it (that key bypasses row level security).
alter table public.roasts enable row level security;
