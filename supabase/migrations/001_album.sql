create table public.members(id uuid primary key references auth.users on delete cascade,role text unique not null check(role in ('gabriel','paula')));
create table public.story(id int primary key check(id=1), body jsonb not null);
create table public.wishes(owner uuid primary key references public.members on delete cascade, body text not null);
create table public.adventures(id uuid primary key,owner uuid not null references public.members on delete cascade,title text not null,photo text not null default '',date text not null default '',memory text not null default '',done boolean not null default false,idea int,created_at timestamptz not null default now(),check(photo='' or photo like owner::text||'/%'));
alter table public.members enable row level security;
alter table public.story enable row level security;
alter table public.wishes enable row level security;
alter table public.adventures enable row level security;
revoke all on public.members,public.story,public.wishes,public.adventures from anon,authenticated;
grant select on public.members to authenticated;
grant select,insert,update on public.story,public.wishes,public.adventures to authenticated;
create policy self on public.members for select to authenticated using(id=(select auth.uid()));
create policy read_story on public.story for select to authenticated using(exists(select 1 from public.members));
create policy write_story on public.story for all to authenticated using(exists(select 1 from public.members where role='gabriel')) with check(exists(select 1 from public.members where role='gabriel'));
create policy private_wish on public.wishes for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy trips on public.adventures for select to authenticated using(exists(select 1 from public.members));
create policy write_trip on public.adventures for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create function public.set_done(entry uuid,value boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.members where id=auth.uid()) then raise exception 'Forbidden'; end if;
 update public.adventures set done=value where id=entry;
 if not found then raise exception 'Missing'; end if;
end; $$;
revoke all on function public.set_done(uuid,boolean) from public,anon;
grant execute on function public.set_done(uuid,boolean) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('keepsakes','keepsakes',false,52428800,array['image/jpeg','image/webp','image/png','image/avif','audio/mpeg','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/x-wav','audio/ogg','video/mp4','video/quicktime','video/webm']);
create policy read_keepsakes on storage.objects for select to authenticated using(bucket_id='keepsakes' and exists(select 1 from public.members));
create policy add_keepsakes on storage.objects for insert to authenticated with check(bucket_id='keepsakes' and (storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.members));
