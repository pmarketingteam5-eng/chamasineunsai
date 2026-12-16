-- 차 마시는 사이 · 응원 보드 서버 (Supabase)
-- Supabase 의 SQL Editor 에 이 파일 내용을 통째로 붙여 넣고 Run 을 누르면 됩니다. (한 번만)

-- 1. 쪽지 표
create table if not exists public.cheers (
  id bigint generated always as identity primary key,
  text text not null check (char_length(btrim(text)) between 1 and 40),
  tea_id text not null check (tea_id in ('green', 'lotus', 'chrysanthemum', 'plum', 'hwangcha')),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. 가리기(신고) 표: 같은 사람(브라우저)은 같은 쪽지를 한 번만 셈
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  cheer_id bigint not null references public.cheers (id) on delete cascade,
  client_id text not null check (char_length(client_id) between 8 and 64),
  created_at timestamptz not null default now(),
  unique (cheer_id, client_id)
);

-- 3. 서로 다른 3명이 가리면 모두에게서 숨김 (운영팀이 주 1회 Table Editor 에서 hidden = true 인 쪽지를 보고 삭제/되살리기)
create or replace function public.hide_reported_cheer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.reports where cheer_id = new.cheer_id) >= 3 then
    update public.cheers set hidden = true where id = new.cheer_id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_report_hide on public.reports;
create trigger on_report_hide
after insert on public.reports
for each row execute function public.hide_reported_cheer();

-- 4. 보안 규칙 (게임 안의 공개 키로 할 수 있는 일만 허락)
alter table public.cheers enable row level security;
alter table public.reports enable row level security;

drop policy if exists "누구나 숨겨지지 않은 쪽지 읽기" on public.cheers;
create policy "누구나 숨겨지지 않은 쪽지 읽기" on public.cheers
  for select to anon using (hidden = false);

drop policy if exists "누구나 쪽지 남기기" on public.cheers;
create policy "누구나 쪽지 남기기" on public.cheers
  for insert to anon with check (hidden = false);

drop policy if exists "누구나 가리기" on public.reports;
create policy "누구나 가리기" on public.reports
  for insert to anon with check (true);
-- 수정·신고 목록 읽기는 허락하지 않음 (운영팀은 Supabase 화면에서 직접)

-- 5. 내 쪽지 지우기: SERVER_UPDATE_delete.sql 내용도 이어서 실행하세요
