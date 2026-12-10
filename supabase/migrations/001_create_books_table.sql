create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  authors text[] not null default '{}',
  status text not null default 'quiero leer' check (status in ('leído', 'quiero leer')),
  format text not null default 'físico' check (format in ('físico', 'ebook', 'audiolibro')),
  source text not null default 'manual' check (source in ('isbn', 'búsqueda', 'manual', 'visión')),
  isbn text,
  cover text,
  pages integer check (pages is null or pages > 0),
  publisher text,
  created_at timestamptz not null default now()
);

create index books_user_id_idx on public.books (user_id);
create index books_user_status_idx on public.books (user_id, status);

alter table public.books enable row level security;

create policy "books_select_own" on public.books
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "books_insert_own" on public.books
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "books_update_own" on public.books
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "books_delete_own" on public.books
  for delete to authenticated using ((select auth.uid()) = user_id);
