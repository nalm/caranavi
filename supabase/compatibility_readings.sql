-- 궁합 결과 저장 테이블 (관리자 전용 조회)
-- Supabase Dashboard > SQL Editor에서 실행해 주세요.

create table if not exists public.compatibility_readings (
  id uuid primary key default gen_random_uuid(),
  person_a_nickname text not null,
  person_a_birth_year int not null,
  person_a_birth_month int not null,
  person_a_birth_day int not null,
  person_a_code int not null,
  person_a_animal text not null,
  person_a_nature text not null,
  person_a_personality text not null,
  person_b_nickname text not null,
  person_b_birth_year int not null,
  person_b_birth_month int not null,
  person_b_birth_day int not null,
  person_b_code int not null,
  person_b_animal text not null,
  person_b_nature text not null,
  person_b_personality text not null,
  score int not null,
  grade text not null,
  headline text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_compatibility_readings_created_at
  on public.compatibility_readings (created_at desc);

-- RLS 활성화: 일반(anon) 사용자는 INSERT만 가능, SELECT는 전면 차단
-- 관리자 서버 API에서 SUPABASE_SERVICE_ROLE_KEY로만 조회합니다.
alter table public.compatibility_readings enable row level security;

drop policy if exists "Allow anon insert compatibility_readings" on public.compatibility_readings;
create policy "Allow anon insert compatibility_readings"
  on public.compatibility_readings
  for insert
  to anon, authenticated
  with check (true);
