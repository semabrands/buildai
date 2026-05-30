-- Allow anyone to read published projects (published_at is set)
create policy "Published projects are publicly readable"
  on public.projects for select
  using (published_at is not null);
