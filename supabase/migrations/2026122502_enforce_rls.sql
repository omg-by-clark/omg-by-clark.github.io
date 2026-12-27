-- Phase 2: run ONLY after the matching frontend and phase-1 smoke tests succeed.
begin;
do $$ declare p record; begin
    for p in select schemaname,tablename,policyname from pg_policies
        where schemaname='public' and tablename in ('users','posts','comments','admin_sessions')
    loop execute format('drop policy %I on %I.%I',p.policyname,p.schemaname,p.tablename); end loop;
end $$;
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.admin_sessions enable row level security;
revoke all on public.users,public.posts,public.comments,public.admin_sessions from public,anon,authenticated;
grant select on public.posts,public.comments to anon,authenticated;
create policy "OMG public posts read" on public.posts for select to anon,authenticated using(true);
create policy "OMG public comments read" on public.comments for select to anon,authenticated using(true);

-- Remove legacy RPC entry points which accepted a username without checking a session.
do $$ declare f record; begin
    for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname in ('login_user','register_user','daily_check_in','create_comment','get_private_user_profile','change_user_password')
    loop execute format('revoke all on function %s from public,anon,authenticated',f.signature); end loop;
end $$;

-- Replace the exact avatar/photo policies observed in this project's Storage.
drop policy if exists "Allow Public Update" on storage.objects;
drop policy if exists "Allow Public Upload" on storage.objects;
drop policy if exists "Allow Public Select" on storage.objects;
drop policy if exists "Allow public photo uploads" on storage.objects;
drop policy if exists "Allow public photo reads" on storage.objects;
drop policy if exists "Public photos read" on storage.objects;
drop policy if exists "Public photos upload webp" on storage.objects;
drop policy if exists "Public avatars read" on storage.objects;
drop policy if exists "Public avatars upload images" on storage.objects;
drop policy if exists "Allow anon delete post photos" on storage.objects;
drop policy if exists "OMG public media read" on storage.objects;
drop policy if exists "OMG own media insert" on storage.objects;
drop policy if exists "OMG own media update" on storage.objects;
drop policy if exists "OMG own media delete" on storage.objects;
create policy "OMG public media read" on storage.objects for select to anon,authenticated
    using(bucket_id in ('avatars','photos'));
create policy "OMG own media insert" on storage.objects for insert to anon,authenticated
    with check(bucket_id in ('avatars','photos') and omg_private.can_write_storage(bucket_id,name));
create policy "OMG own media update" on storage.objects for update to anon,authenticated
    using(bucket_id in ('avatars','photos') and omg_private.can_write_storage(bucket_id,name))
    with check(bucket_id in ('avatars','photos') and omg_private.can_write_storage(bucket_id,name));
create policy "OMG own media delete" on storage.objects for delete to anon,authenticated
    using(bucket_id in ('avatars','photos') and omg_private.can_write_storage(bucket_id,name));
notify pgrst, 'reload schema';
commit;
