-- Sprint 3: Control Financiero (HU-09, HU-10, HU-11, HU-12)

-- 1. Movimientos financieros (ingresos y gastos)
create table if not exists public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('ingreso', 'gasto')),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  description text not null check (char_length(trim(description)) >= 2),
  transaction_date timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_fin_tx_user_date
  on public.financial_transactions (user_id, transaction_date desc);

create index if not exists idx_fin_tx_user_type
  on public.financial_transactions (user_id, type);

create index if not exists idx_fin_tx_user_category
  on public.financial_transactions (user_id, category);

alter table public.financial_transactions enable row level security;

drop policy if exists "Students can view own transactions" on public.financial_transactions;
create policy "Students can view own transactions"
  on public.financial_transactions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own transactions" on public.financial_transactions;
create policy "Students can insert own transactions"
  on public.financial_transactions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own transactions" on public.financial_transactions;
create policy "Students can update own transactions"
  on public.financial_transactions
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own transactions" on public.financial_transactions;
create policy "Students can delete own transactions"
  on public.financial_transactions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Presupuesto por periodo
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  limit_amount numeric(12, 2) not null check (limit_amount > 0),
  period text not null check (period in ('semanal', 'quincenal', 'mensual')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_budgets_one_active_per_user
  on public.budgets (user_id)
  where is_active = true;

alter table public.budgets enable row level security;

drop policy if exists "Students can view own budgets" on public.budgets;
create policy "Students can view own budgets"
  on public.budgets
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own budgets" on public.budgets;
create policy "Students can insert own budgets"
  on public.budgets
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own budgets" on public.budgets;
create policy "Students can update own budgets"
  on public.budgets
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own budgets" on public.budgets;
create policy "Students can delete own budgets"
  on public.budgets
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Trigger updated_at compartido
create or replace function public.set_finance_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_fin_tx_updated_at on public.financial_transactions;
create trigger trg_fin_tx_updated_at
  before update on public.financial_transactions
  for each row
  execute function public.set_finance_updated_at();

drop trigger if exists trg_budgets_updated_at on public.budgets;
create trigger trg_budgets_updated_at
  before update on public.budgets
  for each row
  execute function public.set_finance_updated_at();

-- 4. Permisos explícitos para el rol authenticated + recarga de caché
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.financial_transactions to authenticated;
grant select, insert, update, delete on public.budgets to authenticated;
notify pgrst, 'reload schema';
