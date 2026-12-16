-- 차 마시는 사이 · 응원 보드 서버 업데이트: "내 쪽지 지우기"
-- 이미 SERVER_SETUP.sql 을 실행한 서버에, 이 파일을 SQL Editor 에 통째로 붙여 넣고 Run 한 번.
-- (여러 번 실행해도 괜찮아요)

-- 1. 쪽지마다 '누가(어느 브라우저가) 남겼는지' 익명 번호를 함께 저장
alter table public.cheers add column if not exists client_id text;

-- 2. 그 번호는 게임(공개 키)에서 읽을 수 없게: 읽을 수 있는 칸만 따로 허락
revoke select on public.cheers from anon;
grant select (id, text, tea_id, hidden, created_at) on public.cheers to anon;

-- 3. 지우기: 쪽지 번호 + 남긴 브라우저 번호가 맞을 때만 지움 (다른 사람 쪽지는 못 지움)
create or replace function public.delete_my_cheer(p_id bigint, p_client text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  if p_client is null or char_length(p_client) < 8 then
    return false;
  end if;
  delete from public.cheers where id = p_id and client_id = p_client;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

revoke all on function public.delete_my_cheer(bigint, text) from public;
grant execute on function public.delete_my_cheer(bigint, text) to anon;

-- 4. 서버가 바뀐 표 모양을 바로 알아차리게
notify pgrst, 'reload schema';
