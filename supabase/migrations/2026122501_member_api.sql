-- Phase 1: install authenticated member APIs before changing existing policies.
-- Run the matching frontend before phase 2. Existing account passwords stay unchanged.
begin;

create schema if not exists omg_private;
revoke all on schema omg_private from public, anon, authenticated;
grant usage on schema omg_private to anon, authenticated;

create table if not exists omg_private.member_sessions (
    id uuid primary key default gen_random_uuid(),
    user_id bigint not null references public.users(id) on delete cascade,
    expires_at timestamptz not null default (now() + interval '30 days')
);
create table if not exists omg_private.login_attempts (
    username text primary key,
    started_at timestamptz not null default now(),
    attempts integer not null default 0
);
create table if not exists omg_private.post_votes (
    post_id bigint not null references public.posts(id) on delete cascade,
    voter text not null,
    value smallint not null check (value in (-1, 0, 1)),
    primary key (post_id, voter)
);
create table if not exists omg_private.login_rewards (
    user_id bigint not null references public.users(id) on delete cascade,
    reward_date date not null,
    primary key (user_id, reward_date)
);

alter table omg_private.member_sessions enable row level security;
alter table omg_private.login_attempts enable row level security;
alter table omg_private.post_votes enable row level security;
alter table omg_private.login_rewards enable row level security;
revoke all on all tables in schema omg_private from public, anon, authenticated;

alter table public.posts add column if not exists author_id bigint references public.users(id) on delete set null;
alter table public.comments add column if not exists author_id bigint references public.users(id) on delete set null;
update public.posts p set author_id = u.id from public.users u where p.author_id is null and p.nickname = u.username;
update public.comments c set author_id = u.id from public.users u where c.author_id is null and c.nickname = u.username;
create index if not exists omg_posts_author_idx on public.posts(author_id);
create index if not exists omg_comments_author_idx on public.comments(author_id);
create unique index if not exists omg_users_username_unique on public.users(username);

create or replace function omg_private.request_header(p_name text)
returns text language sql stable set search_path = '' as $$
    select coalesce(nullif(current_setting('request.headers',true),'')::jsonb,'{}'::jsonb)->>p_name;
$$;

create or replace function omg_private.member_id()
returns bigint language sql stable security definer set search_path = '' as $$
    select s.user_id from omg_private.member_sessions s
    where s.id::text = omg_private.request_header('x-omg-session') and s.expires_at > now();
$$;

create or replace function omg_private.is_banned(p_ban jsonb)
returns boolean language plpgsql stable set search_path = '' as $$
declare v_expiry timestamptz; v_started timestamptz;
begin
    if jsonb_typeof(p_ban) <> 'object' or p_ban is null then return false; end if;
    if coalesce((p_ban->>'permanent')::boolean, false) then return true; end if;
    if nullif(p_ban->>'expires_at_utc','') is not null then
        v_expiry := (p_ban->>'expires_at_utc')::timestamptz;
    else
        v_started := coalesce(nullif(p_ban->>'banned_at_utc',''),nullif(p_ban->>'banned_at',''),nullif(p_ban->>'started_at_utc',''))::timestamptz;
        v_expiry := v_started + (p_ban->>'duration_hours')::numeric * interval '1 hour';
    end if;
    return coalesce(v_expiry > now(), false);
exception when invalid_text_representation or datetime_field_overflow then
    return true;
end;
$$;

create or replace function omg_private.require_member(p_allow_banned boolean default false)
returns public.users language plpgsql stable security definer set search_path = '' as $$
declare v_user public.users;
begin
    select u.* into v_user from public.users u where u.id = omg_private.member_id();
    if not found then raise exception using errcode='28000', message='请重新登录。'; end if;
    if not p_allow_banned and omg_private.is_banned(v_user.ban_info) then
        raise exception using errcode='42501', message='该账号当前已被封禁。';
    end if;
    return v_user;
end;
$$;

create or replace function public.omg_login_user(p_username text, p_password_sha256 text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_count integer; v_reward integer := 0; v_token uuid;
begin
    insert into omg_private.login_attempts(username, attempts) values(btrim(p_username),1)
    on conflict(username) do update set
        attempts = case when omg_private.login_attempts.started_at < now()-interval '15 minutes' then 1 else omg_private.login_attempts.attempts+1 end,
        started_at = case when omg_private.login_attempts.started_at < now()-interval '15 minutes' then now() else omg_private.login_attempts.started_at end
    returning attempts into v_count;
    if v_count > 30 then return jsonb_build_object('auth_error','登录尝试过多，请稍后再试。'); end if;
    select u.* into v_user from public.users u
    where u.username = btrim(p_username) and u.password = p_password_sha256 for update;
    if not found then return null; end if;
    -- Identity comes exclusively from the validated database row, never localStorage.
    insert into omg_private.member_sessions(user_id,expires_at)
    values(v_user.id,now()+interval '30 days') returning id into v_token;
    delete from omg_private.login_attempts where username=btrim(p_username);
    if not omg_private.is_banned(v_user.ban_info) then
        insert into omg_private.login_rewards(user_id,reward_date)
        values(v_user.id,(now() at time zone 'Asia/Shanghai')::date) on conflict do nothing;
        get diagnostics v_count = row_count;
        if v_count = 1 then
            v_reward := 5;
            update public.users set points=coalesce(points,0)+v_reward where id=v_user.id returning * into v_user;
        end if;
    end if;
    return jsonb_build_object('id',v_user.id,'username',v_user.username,'points',v_user.points,
        'login_reward',v_reward,'points_awarded_by_rpc',true,'ban_info',v_user.ban_info,'session_token',v_token);
end;
$$;

create or replace function public.omg_register_user(p_username text, p_password_sha256 text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users;
begin
    if p_username is null or char_length(btrim(p_username)) not between 1 and 40 then
        raise exception '用户名长度必须为 1 至 40 个字符。';
    end if;
    if p_password_sha256 is null or p_password_sha256 !~ '^[0-9a-f]{64}$' then raise exception '密码格式无效。'; end if;
    insert into public.users(username,password,points,is_admin,inventory,ban_info)
    values(btrim(p_username),p_password_sha256,0,false,'{}'::jsonb,'{}'::jsonb) returning * into v_user;
    return jsonb_build_object('id',v_user.id,'username',v_user.username,'points',v_user.points);
end;
$$;

create or replace function public.omg_current_profile()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_user public.users;
begin
    v_user := omg_private.require_member(true);
    return to_jsonb(v_user) - 'password';
end;
$$;

create or replace function public.omg_logout()
returns void language sql security definer set search_path = '' as $$
    delete from omg_private.member_sessions where id::text=omg_private.request_header('x-omg-session');
$$;

create or replace function public.omg_daily_check_in(p_username text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_today date := (now() at time zone 'Asia/Shanghai')::date;
    v_last date; v_reward integer := 0; v_streak integer;
begin
    v_user := omg_private.require_member();
    select * into v_user from public.users where id=v_user.id for update;
    v_last := (v_user.last_check_in at time zone 'Asia/Shanghai')::date;
    if v_last = v_today then
        return jsonb_build_object('reward_points',0,'total_points',v_user.points,'check_in_count',v_user.check_in_count,
            'daily_streak',v_user.daily_streak,'last_check_in',v_user.last_check_in,'already_checked',true);
    end if;
    v_reward := floor(random()*10)::integer+1;
    v_streak := case when v_last=v_today-1 then coalesce(v_user.daily_streak,0)+1 else 1 end;
    update public.users set points=coalesce(points,0)+v_reward,last_check_in=now(),
        check_in_count=coalesce(check_in_count,0)+1,daily_streak=v_streak
    where id=v_user.id returning * into v_user;
    return jsonb_build_object('reward_points',v_reward,'total_points',v_user.points,'check_in_count',v_user.check_in_count,
        'daily_streak',v_user.daily_streak,'last_check_in',v_user.last_check_in,'already_checked',false);
end;
$$;

create or replace function public.omg_create_post(p_title text,p_content text,p_keywords jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_id bigint;
begin
    v_user := omg_private.require_member();
    if p_title is null or char_length(btrim(p_title)) not between 1 and 200 then raise exception '标题长度必须为 1 至 200 字。'; end if;
    if p_content is null or char_length(btrim(p_content)) not between 1 and 20000 then raise exception '正文长度必须为 1 至 20000 字。'; end if;
    if p_keywords is null or jsonb_typeof(p_keywords)<>'array' or jsonb_array_length(p_keywords)>20 then raise exception '关键词格式无效。'; end if;
    if exists(select 1 from jsonb_array_elements(p_keywords) k where jsonb_typeof(k)<>'string' or char_length(k#>>'{}')>100) then raise exception '关键词格式无效。'; end if;
    insert into public.posts(nickname,author_id,title,content,keywords,likes,dislike,reads)
    values(v_user.username,v_user.id,btrim(p_title),p_content,p_keywords,0,0,0) returning id into v_id;
    update public.users set points=coalesce(points,0)+10 where id=v_user.id returning * into v_user;
    return jsonb_build_object('id',v_id,'nickname',v_user.username,'user_points',v_user.points);
end;
$$;

create or replace function public.omg_create_comment(p_post_id text,p_nickname text,p_content text,p_reply_to text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_post bigint := p_post_id::bigint; v_reply bigint := nullif(p_reply_to,'')::bigint;
begin
    v_user := omg_private.require_member();
    if p_content is null or char_length(btrim(p_content)) not between 1 and 2000 then raise exception '评论长度必须为 1 至 2000 字。'; end if;
    if not exists(select 1 from public.posts where id=v_post) then raise exception '帖子不存在。'; end if;
    if v_reply = 0 then v_reply := null; end if;
    if v_reply is not null and not exists(select 1 from public.comments where id=v_reply and post_id=v_post) then raise exception '回复目标不属于该帖子。'; end if;
    insert into public.comments(post_id,nickname,author_id,content,reply_to)
    values(v_post,v_user.username,v_user.id,p_content,v_reply);
    update public.users set points=coalesce(points,0)+5 where id=v_user.id returning * into v_user;
    return jsonb_build_object('user_points',v_user.points);
end;
$$;

create or replace function public.omg_vote(p_post_id bigint,p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_member bigint; v_user public.users; v_voter text; v_old smallint := 0; v_next smallint;
    v_likes bigint; v_dislike bigint;
begin
    if coalesce(omg_private.request_header('x-omg-visitor'),'') not similar to '[0-9a-f-]{36}' then raise exception '无效的访客标识。'; end if;
    if p_action not in ('like','dislike') or p_action is null then raise exception '无效的投票。'; end if;
    v_member := omg_private.member_id();
    if v_member is not null then v_user := omg_private.require_member(); end if;
    v_voter := case when v_member is null then 'guest:'||omg_private.request_header('x-omg-visitor') else 'user:'||v_member::text end;
    perform 1 from public.posts where id=p_post_id for update;
    if not found then raise exception '帖子不存在。'; end if;
    select value into v_old from omg_private.post_votes where post_id=p_post_id and voter=v_voter;
    v_old := coalesce(v_old,0);
    v_next := case when p_action='like' then 1 else -1 end;
    if v_next=v_old then v_next:=0; end if;
    insert into omg_private.post_votes(post_id,voter,value) values(p_post_id,v_voter,v_next)
    on conflict(post_id,voter) do update set value=excluded.value;
    update public.posts set likes=greatest(0,coalesce(likes,0)-(v_old=1)::integer+(v_next=1)::integer),
        dislike=greatest(0,coalesce(dislike,0)-(v_old=-1)::integer+(v_next=-1)::integer)
    where id=p_post_id returning likes,dislike into v_likes,v_dislike;
    return jsonb_build_object('likes',v_likes,'dislike',v_dislike,'vote_state',case v_next when 1 then 'like' when -1 then 'dislike' else 'none' end);
end;
$$;

create or replace function public.omg_record_read(p_post_id bigint)
returns void language sql security definer set search_path = '' as $$
    update public.posts set reads=coalesce(reads,0)+1 where id=p_post_id;
$$;

create or replace function public.omg_delete_post(p_post_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user public.users;
begin
    v_user := omg_private.require_member();
    perform 1 from public.posts where id=p_post_id and (author_id=v_user.id or v_user.is_admin is true) for update;
    if not found then raise exception using errcode='42501',message='只能删除自己的帖子。'; end if;
    delete from public.comments where post_id=p_post_id;
    delete from public.posts where id=p_post_id;
end;
$$;

create or replace function public.omg_change_user_password(p_username text,p_old_password_sha256 text,p_new_password_sha256 text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user public.users;
begin
    v_user := omg_private.require_member();
    if p_new_password_sha256 is null or p_new_password_sha256 !~ '^[0-9a-f]{64}$' then raise exception '密码格式无效。'; end if;
    update public.users set password=p_new_password_sha256 where id=v_user.id and password=p_old_password_sha256;
    if not found then return false; end if;
    delete from omg_private.member_sessions where user_id=v_user.id;
    delete from public.admin_sessions where username=v_user.username;
    return true;
end;
$$;

create or replace function public.omg_purchase_item(p_item_id integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user public.users; v_price integer; v_inventory jsonb; v_expiry timestamptz;
begin
    v_user := omg_private.require_member();
    v_price := case p_item_id when 100 then 20 when 101 then 10 when 102 then 10 else null end;
    if v_price is null then raise exception '商品不存在。'; end if;
    select * into v_user from public.users where id=v_user.id for update;
    if coalesce(v_user.points,0)<v_price then raise exception '积分不足。'; end if;
    v_inventory := case when jsonb_typeof(v_user.inventory)='object' then v_user.inventory else '{}'::jsonb end;
    v_expiry := greatest(now(),(v_inventory->>p_item_id::text)::timestamptz)+interval '24 hours';
    v_inventory := jsonb_set(v_inventory,array[p_item_id::text],to_jsonb(v_expiry));
    update public.users set points=coalesce(points,0)-v_price,inventory=v_inventory where id=v_user.id returning * into v_user;
    return jsonb_build_object('points',v_user.points,'inventory',v_inventory,'expires_at',v_expiry);
end;
$$;

-- Match the existing JS btoa(encodeURIComponent(username)).replace(/=/g, '') paths.
create or replace function omg_private.avatar_name(p_username text)
returns text language sql immutable strict set search_path = '' as $$
    select replace(replace(encode(convert_to(coalesce(string_agg(
        case when get_byte(b,i) between 48 and 57 or get_byte(b,i) between 65 and 90 or get_byte(b,i) between 97 and 122
            or chr(get_byte(b,i)) in ('-','_','.','!','~','*','''','(',')') then chr(get_byte(b,i))
            else '%'||upper(lpad(to_hex(get_byte(b,i)),2,'0')) end,'' order by i),''),'UTF8'),'base64'),'=',''),E'\n','')||'.webp'
    from (select convert_to(p_username,'UTF8') b) s cross join lateral generate_series(0,length(b)-1) g(i);
$$;

create or replace function omg_private.can_write_storage(p_bucket text,p_name text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v_user public.users;
begin
    select * into v_user from public.users where id=omg_private.member_id();
    if not found or omg_private.is_banned(v_user.ban_info) then return false; end if;
    if p_bucket='avatars' then return p_name=omg_private.avatar_name(v_user.username); end if;
    if p_bucket='photos' then
        return exists(select 1 from public.posts p where p_name=p.id::text||'.webp' and (p.author_id=v_user.id or v_user.is_admin is true));
    end if;
    return false;
end;
$$;

-- Refresh the existing admin session helper: a valid token must still belong to a current administrator.
create or replace function public.touch_admin_session(p_username text,p_session_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
    update public.admin_sessions s set last_seen_at=now(),expires_at=now()+interval '45 minutes'
    where s.username=p_username and s.id=p_session_token and s.expires_at>now()
        and exists(select 1 from public.users u where u.username=s.username and u.is_admin is true and not omg_private.is_banned(u.ban_info));
    get diagnostics v_count = row_count;
    return v_count=1;
end;
$$;

-- Existing admin implementation incorrectly used array operators on a jsonb keywords column.
create or replace function public.admin_mark_post_suspected_repost(p_username text,p_session_token uuid,p_post_id bigint)
returns setof public.posts language plpgsql security definer set search_path = '' as $$
begin
    if not public.touch_admin_session(p_username,p_session_token) then raise exception 'Admin session required'; end if;
    update public.posts set keywords=case when coalesce(keywords,'[]'::jsonb) ? '#疑似搬运 Suspected Repost'
        then keywords else coalesce(keywords,'[]'::jsonb)||jsonb_build_array('#疑似搬运 Suspected Repost') end where id=p_post_id;
    return query select * from public.posts where id=p_post_id;
end;
$$;

revoke all on all functions in schema omg_private from public, anon, authenticated;
grant execute on function omg_private.can_write_storage(text,text) to anon,authenticated;
do $$ declare f record; begin
    for f in select p.oid::regprocedure as signature,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname like 'omg\_%' escape '\'
    loop
        execute format('revoke all on function %s from public, anon, authenticated',f.signature);
        execute format('grant execute on function %s to authenticated',f.signature);
        execute format('grant execute on function %s to anon',f.signature);
    end loop;
end $$;
notify pgrst, 'reload schema';
commit;
