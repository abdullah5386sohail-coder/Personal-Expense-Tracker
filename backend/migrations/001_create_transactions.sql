-- Personal Expense Tracker: transactions table, row level security, summary.

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  -- Taken from the verified access token; clients have no privilege to set it.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  amount numeric(14, 2) not null,
  category text not null,
  date date not null,
  type text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_title_length check (char_length(btrim(title)) between 1 and 200),
  -- In Postgres NaN sorts above every number, so "> 0" alone would accept it.
  constraint transactions_amount_positive check (amount > 0 and amount <> 'NaN'),
  constraint transactions_category_valid check (category in ('Food', 'Travel', 'Bills', 'Other')),
  constraint transactions_type_valid check (type in ('Income', 'Expense'))
);

-- Serves the per-user list in its display order.
create index transactions_user_date_idx
  on public.transactions (user_id, date desc, created_at desc, id desc);

-- Serve the category and type filters, newest first.
create index transactions_user_category_date_idx
  on public.transactions (user_id, category, date desc);
create index transactions_user_type_date_idx
  on public.transactions (user_id, type, date desc);

create function public.set_transactions_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_transactions_updated_at();

-- Privileges: signed-in users only, and only the five business fields are writable.
revoke all on public.transactions from public, anon, authenticated;
grant select, delete on public.transactions to authenticated;
grant insert (title, amount, category, date, type) on public.transactions to authenticated;
grant update (title, amount, category, date, type) on public.transactions to authenticated;

alter table public.transactions enable row level security;

create policy "Users can view their own transactions"
  on public.transactions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own transactions"
  on public.transactions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own transactions"
  on public.transactions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own transactions"
  on public.transactions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Dashboard totals, summed in the database so no row limit can truncate them.
create function public.get_transaction_summary()
returns table (total_income numeric, total_expense numeric, balance numeric)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(sum(t.amount) filter (where t.type = 'Income'), 0),
    coalesce(sum(t.amount) filter (where t.type = 'Expense'), 0),
    coalesce(sum(case when t.type = 'Income' then t.amount else -t.amount end), 0)
  from public.transactions t
  where t.user_id = (select auth.uid());
$$;

revoke all on function public.get_transaction_summary() from public, anon;
grant execute on function public.get_transaction_summary() to authenticated;
