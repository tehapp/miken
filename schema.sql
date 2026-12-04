-- MikenChat: выполните целиком в Supabase → SQL Editor
create extension if not exists pgcrypto;
create table users(id uuid primary key default gen_random_uuid(),phone text unique not null,password_hash text not null,first_name text not null,last_name text,username text unique not null,avatar_color text default '#3B5BFD',avatar_url text,status_emoji text,bio text,last_seen timestamptz default now());
create table chats(id uuid primary key default gen_random_uuid(),user_a uuid not null references users on delete cascade,user_b uuid not null references users on delete cascade,created_at timestamptz default now(),unique(user_a,user_b)); -- user_a=user_b → «Избранное»
create table messages(id uuid primary key default gen_random_uuid(),chat_id uuid not null references chats on delete cascade,sender_id uuid not null references users on delete cascade,text text not null,reply_to_id uuid references messages on delete set null,is_read boolean default false,created_at timestamptz default now());
create view profiles as select id,phone,first_name,last_name,username,avatar_color,avatar_url,status_emoji,bio,last_seen from users;
alter table users enable row level security; revoke all on users from anon,authenticated;
alter table chats enable row level security; alter table messages enable row level security;
create policy open_chats on chats for all using(true) with check(true);
create policy open_msgs on messages for all using(true) with check(true);
grant select on profiles to anon,authenticated;
grant select,insert,update,delete on chats,messages to anon,authenticated;

create function register(p_phone text,p_password text,p_first text,p_last text,p_username text) returns json language plpgsql security definer set search_path=public,extensions as $$
declare u users; un text:=regexp_replace(lower(coalesce(nullif(trim(p_username),''),'user'||right(p_phone,6))),'[^a-z0-9_]','','g');
begin
 if exists(select 1 from users where phone=p_phone) then raise exception 'Этот номер уже зарегистрирован'; end if;
 if exists(select 1 from users where username=un) then raise exception 'Юзернейм занят'; end if;
 insert into users(phone,password_hash,first_name,last_name,username,avatar_color) values(p_phone,crypt(p_password,gen_salt('bf')),trim(p_first),nullif(trim(p_last),''),un,(array['#3B5BFD','#FF9F0A','#30D158','#BF5AF2','#FF375F'])[1+floor(random()*5)::int]) returning * into u;
 insert into chats(user_a,user_b) values(u.id,u.id);
 return (select row_to_json(p) from profiles p where p.id=u.id);
end $$;

create function login(p_phone text,p_password text) returns json language plpgsql security definer set search_path=public,extensions as $$
declare u users;
begin
 select * into u from users where phone=p_phone and password_hash=crypt(p_password,password_hash);
 if not found then raise exception 'Неверный номер или пароль'; end if;
 update users set last_seen=now() where id=u.id;
 return (select row_to_json(p) from profiles p where p.id=u.id);
end $$;

create function get_chat(a uuid,b uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare c uuid;
begin
 select id into c from chats where (user_a=a and user_b=b) or (user_a=b and user_b=a) limit 1;
 if c is null then insert into chats(user_a,user_b) values(a,b) returning id into c; end if;
 return c;
end $$;

create function touch(p_id uuid) returns void language sql security definer set search_path=public as $$ update users set last_seen=now() where id=p_id $$;

create function update_profile(p_id uuid,p jsonb) returns void language sql security definer set search_path=public as $$
 update users set
  first_name=coalesce(nullif(trim(p->>'first_name'),''),first_name),
  last_name=case when p ? 'last_name' then nullif(trim(p->>'last_name'),'') else last_name end,
  username=coalesce(nullif(regexp_replace(lower(p->>'username'),'[^a-z0-9_]','','g'),''),username),
  avatar_color=coalesce(p->>'avatar_color',avatar_color),
  avatar_url=case when p ? 'avatar_url' then p->>'avatar_url' else avatar_url end,
  status_emoji=case when p ? 'status_emoji' then nullif(p->>'status_emoji','') else status_emoji end,
  bio=case when p ? 'bio' then p->>'bio' else bio end
 where id=p_id $$;

create function change_password(p_id uuid,p_old text,p_new text) returns void language plpgsql security definer set search_path=public,extensions as $$
begin
 update users set password_hash=crypt(p_new,gen_salt('bf')) where id=p_id and password_hash=crypt(p_old,password_hash);
 if not found then raise exception 'Старый пароль неверен'; end if;
end $$;
grant execute on function register,login,get_chat,touch,update_profile,change_password to anon,authenticated;
alter publication supabase_realtime add table messages,chats;
