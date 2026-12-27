-- Run after 2026122501_member_api.sql and 2026122502_enforce_rls.sql.
-- Password format: 32 lowercase hex salt + ':' + SHA256(UTF8(salt_hex || raw_password)).
begin;
create schema if not exists extensions;
do $$ begin
    if to_regprocedure('extensions.gen_random_bytes(integer)') is null then
        create extension if not exists pgcrypto with schema extensions;
    end if;
    if to_regprocedure('extensions.gen_random_bytes(integer)') is null then
        raise exception 'pgcrypto.gen_random_bytes must be available in the extensions schema';
    end if;
end $$;

create or replace function omg_private.password_clock()
returns timestamptz language sql volatile set search_path = '' as $$
    select clock_timestamp();
$$;

create or replace function omg_private.salt_password(p_password text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare v_salt text;
begin
    if p_password is null or octet_length(p_password)>4096 or char_length(p_password)<1 then
        raise exception '密码不能为空，且不超过 4096 字节。';
    end if;
    v_salt := encode(extensions.gen_random_bytes(16),'hex');
    return v_salt||':'||encode(sha256(convert_to(v_salt||p_password,'UTF8')),'hex');
end;
$$;

create or replace function omg_private.password_status(p_stored text,p_password text)
returns text language plpgsql volatile set search_path = '' as $$
declare v_salt text;
begin
    if p_password is null or octet_length(p_password)>4096 then return 'invalid'; end if;
    if p_stored ~ '^[0-9a-f]{32}:[0-9a-f]{64}$' then
        v_salt := split_part(p_stored,':',1);
        if split_part(p_stored,':',2)=encode(sha256(convert_to(v_salt||p_password,'UTF8')),'hex') then return 'valid'; end if;
    elsif p_stored ~ '^[0-9a-f]{64}$' then
        if omg_private.password_clock()>=timestamptz '2027-02-01 00:00:00+00' then return 'expired'; end if;
        if p_stored=encode(sha256(convert_to(p_password,'UTF8')),'hex') then return 'migrate'; end if;
    end if;
    return 'invalid';
end;
$$;

create or replace function public.omg_password_login(p_username text,p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_count integer; v_reward integer:=0; v_token uuid; v_status text;
begin
    if p_username is null or btrim(p_username)='' or p_password is null or octet_length(p_password)>4096 then return null; end if;
    insert into omg_private.login_attempts(username,attempts) values(btrim(p_username),1)
    on conflict(username) do update set
        attempts=case when omg_private.login_attempts.started_at<now()-interval '15 minutes' then 1 else omg_private.login_attempts.attempts+1 end,
        started_at=case when omg_private.login_attempts.started_at<now()-interval '15 minutes' then now() else omg_private.login_attempts.started_at end
    returning attempts into v_count;
    if v_count>30 then return jsonb_build_object('auth_error','登录尝试过多，请稍后再试。'); end if;
    select * into v_user from public.users where username=btrim(p_username) for update;
    if not found then return null; end if;
    v_status:=omg_private.password_status(v_user.password,p_password);
    if v_status='expired' then return jsonb_build_object('auth_error','该账号未在截止前升级密码，需重置密码后登录。','code','PASSWORD_UPGRADE_REQUIRED'); end if;
    if v_status='invalid' then return null; end if;
    if v_status='migrate' then
        -- Hold the user row lock through verification, upgrade and session creation.
        update public.users set password=omg_private.salt_password(p_password) where id=v_user.id returning * into v_user;
    end if;
    insert into omg_private.member_sessions(user_id,expires_at) values(v_user.id,now()+interval '30 days') returning id into v_token;
    delete from omg_private.login_attempts where username=v_user.username;
    if not omg_private.is_banned(v_user.ban_info) then
        insert into omg_private.login_rewards(user_id,reward_date) values(v_user.id,(now() at time zone 'Asia/Shanghai')::date) on conflict do nothing;
        get diagnostics v_count=row_count;
        if v_count=1 then
            v_reward:=5;
            update public.users set points=coalesce(points,0)+v_reward where id=v_user.id returning * into v_user;
        end if;
    end if;
    return jsonb_build_object('id',v_user.id,'username',v_user.username,'points',v_user.points,
        'login_reward',v_reward,'points_awarded_by_rpc',true,'ban_info',v_user.ban_info,'session_token',v_token);
end;
$$;

create or replace function public.omg_password_register(p_username text,p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users;
begin
    if p_username is null or char_length(btrim(p_username)) not between 1 and 40 then raise exception '用户名长度必须为 1 至 40 个字符。'; end if;
    if p_password is null or char_length(p_password)<6 then raise exception '新密码至少需要 6 位。'; end if;
    insert into public.users(username,password,points,is_admin,inventory,ban_info)
    values(btrim(p_username),omg_private.salt_password(p_password),0,false,'{}'::jsonb,'{}'::jsonb) returning * into v_user;
    return jsonb_build_object('id',v_user.id,'username',v_user.username,'points',v_user.points);
end;
$$;

create or replace function public.omg_password_change(p_old_password text,p_new_password text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_status text;
begin
    v_user:=omg_private.require_member();
    select * into v_user from public.users where id=v_user.id for update;
    v_status:=omg_private.password_status(v_user.password,p_old_password);
    if v_status not in ('valid','migrate') then return false; end if;
    if p_new_password is null or char_length(p_new_password)<6 then raise exception '新密码至少需要 6 位。'; end if;
    update public.users set password=omg_private.salt_password(p_new_password) where id=v_user.id;
    delete from omg_private.member_sessions where user_id=v_user.id;
    delete from public.admin_sessions where username=v_user.username;
    return true;
end;
$$;

create or replace function public.omg_password_admin_session(p_username text,p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_login jsonb; v_user public.users; v_token uuid:=gen_random_uuid(); v_expiry timestamptz:=now()+interval '45 minutes';
begin
    -- Reuse the exact same migration/deadline/rate-limit rules for admin reauthentication.
    v_login:=public.omg_password_login(p_username,p_password);
    if v_login is null or v_login ? 'auth_error' then return v_login; end if;
    select * into v_user from public.users where id=(v_login->>'id')::bigint;
    -- The member token is internal here; admin reauthentication issues only an admin token.
    delete from omg_private.member_sessions where id=(v_login->>'session_token')::uuid;
    if not coalesce(v_user.is_admin,false) or omg_private.is_banned(v_user.ban_info) then return null; end if;
    delete from public.admin_sessions where username=v_user.username;
    insert into public.admin_sessions(id,username,expires_at,last_seen_at) values(v_token,v_user.username,v_expiry,now());
    return jsonb_build_object('session_token',v_token,'expires_at',v_expiry,'username',v_user.username);
end;
$$;

revoke all on function omg_private.password_clock(),omg_private.salt_password(text),omg_private.password_status(text,text) from public,anon,authenticated;
do $$ declare f record; begin
    for f in select p.oid::regprocedure as signature,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname in (
            'login_user','register_user','change_user_password','start_admin_session',
            'omg_login_user','omg_register_user','omg_change_user_password',
            'omg_password_login','omg_password_register','omg_password_change','omg_password_admin_session')
    loop
        execute format('revoke all on function %s from public,anon,authenticated',f.signature);
        if left(f.proname,13)='omg_password_' then execute format('grant execute on function %s to anon,authenticated',f.signature); end if;
    end loop;
end $$;
notify pgrst,'reload schema';
commit;
