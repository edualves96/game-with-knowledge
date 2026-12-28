-- Playing together: who sits at a table and what each one did there, and everything is erased within a day.
-- It runs once, after ranking.sql. The games may only call the seven functions at the end (js/together/room.js).
-- The database knows no game: it keeps the moves in order, with a number drawn for each one, and every device follows them
-- with the same rules. A move is only a number, and the names are the ones the site gives, so nobody can write to anybody.

create schema together; -- only the schema "public" can be reached from the internet

create table together.rooms (
  id uuid primary key default gen_random_uuid(),  -- also the name of the live line between the devices: only who is in gets to know it
  code integer not null unique,                   -- the invitation. It opens the room only until the game starts
  game text not null check (game in ('street', 'postcards', 'football')),
  rules integer not null,                         -- devices with different rules would not see the same game
  places smallint not null check (places between 2 and 4),
  round integer not null default 1,               -- goes up when they play again
  luck integer,                                   -- drawn when the game starts. Empty while they wait for each other
  opened timestamptz not null default now()
);
create index rooms_opened on together.rooms (opened);

create table together.seats (
  key uuid primary key,                           -- made at random on the device for this room only: whoever has it plays from this seat
  room uuid not null references together.rooms on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  name text not null,
  round integer not null,                         -- the last one they said yes to
  came timestamptz not null default now(),        -- to this round: whoever came first starts the game
  seen timestamptz not null default now(),
  unique (room, seat)
);

create table together.moves (
  room uuid not null references together.rooms on delete cascade,
  n integer not null,
  seat smallint not null,
  what smallint not null,
  luck integer not null,
  primary key (room, n)
);

create table together.misses (at timestamptz not null default now()); -- wrong invitations of the last minute, and nothing about who tried

-- With no policies, nobody reads or changes a table directly.
alter table together.rooms enable row level security;
alter table together.seats enable row level security;
alter table together.moves enable row level security;
alter table together.misses enable row level security;

create function together.draw() returns integer language sql volatile set search_path = '' as $$
  select ('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))::bit(28)::integer;
$$;

create function together.erase_old() returns void language sql volatile set search_path = '' as $$
  delete from together.rooms where opened < now() - interval '20 hours';
  delete from together.misses where at < now() - interval '1 minute';
$$;

-- The names the site gives, with the number the ranking may have added.
create function together.known(player_name text) returns boolean language sql stable set search_path = '' as $$
  select player_name ~ '^\D+\d{0,9}$' and exists (select from ranking.names n where n.name = regexp_replace(player_name, '\d+$', ''));
$$;

create function together.first(room uuid, round integer) returns smallint language sql stable set search_path = '' as $$
  select s.seat from together.seats s where s.room = first.room and s.round = first.round order by s.came, s.seat limit 1;
$$;

-- The room as a player sees it: who is in this round, and the moves after the ones they have.
-- Whoever has not said yes to another round still sees the end of the last one.
create function together.look(player uuid, round integer, since integer) returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'code', r.code, 'line', r.id, 'game', r.game, 'rules', r.rules, 'places', r.places, 'round', r.round, 'luck', r.luck,
    'seat', me.seat, 'in', me.round = r.round, 'first', together.first(r.id, r.round),
    'seats', (select coalesce(json_agg(json_build_object('seat', s.seat, 'name', s.name, 'quiet', case when s.seen = '-infinity' then 9999 else least(9999, extract(epoch from now() - s.seen)::integer) end) order by s.seat), '[]')
      from together.seats s where s.room = r.id and s.round = r.round),
    'moves', (select coalesce(json_agg(json_build_array(m.n, m.seat, m.what, m.luck) order by m.n), '[]')
      from together.moves m where m.room = r.id and (r.luck is not null or me.round < r.round) and m.n > case when look.round = me.round then coalesce(look.since, 0) else 0 end))
  from together.seats me join together.rooms r on r.id = me.room where me.key = player;
$$;

/* What the games may ask */

create function public.open_room(player uuid, player_name text, game text, rules integer, places integer) returns json
language plpgsql security definer set search_path = '' as $$
declare
  number integer;
  fresh uuid;
begin
  perform together.erase_old();
  if player is null or not together.known(player_name) then raise exception 'Unknown player'; end if;
  if (select count(*) from together.rooms r where r.opened > now() - interval '1 minute') >= 30
    or (select count(*) from together.rooms) >= 3000 then return json_build_object('problem', 'busy'); end if;
  loop
    number := 100000 + together.draw() % 900000;
    exit when not exists (select from together.rooms r where r.code = number);
  end loop;
  insert into together.rooms (code, game, rules, places) values (number, open_room.game, open_room.rules, open_room.places) returning id into fresh;
  insert into together.seats (key, room, seat, name, round) values (player, fresh, 0, player_name, 1);
  return together.look(player, 1, 0);
end $$;

-- With the invitation. Whoever tries numbers at random is stopped after a few wrong ones a minute, all together.
create function public.join_room(player uuid, player_name text, code integer, game text, rules integer) returns json
language plpgsql security definer set search_path = '' as $$
declare
  room together.rooms;
  free smallint;
begin
  if player is null or not together.known(player_name) then raise exception 'Unknown player'; end if;
  if (select count(*) from together.misses m where m.at > now() - interval '1 minute') >= 40 then return json_build_object('problem', 'busy'); end if;

  select * into room from together.rooms r where r.code = join_room.code and r.opened > now() - interval '20 hours' for update;
  if room.id is null or room.game <> join_room.game then
    perform together.erase_old();
    insert into together.misses default values;
    return json_build_object('problem', 'none');
  end if;
  if exists (select from together.seats s where s.key = player and s.room = room.id) then return together.look(player, 0, 0); end if;
  if room.rules <> join_room.rules then return json_build_object('problem', 'rules', 'rules', room.rules); end if;
  if room.luck is not null then return json_build_object('problem', 'started'); end if;

  select min(n) into free from generate_series(0, room.places - 1) n where not exists (select from together.seats s where s.room = room.id and s.seat = n);
  if free is null then return json_build_object('problem', 'full'); end if;
  insert into together.seats (key, room, seat, name, round) values (player, room.id, free, player_name, room.round);
  return together.look(player, 0, 0);
end $$;

-- here: whether this counts as being at the table. A device where nobody has touched anything for a while looks, but is not there.
create function public.see_room(player uuid, round integer, since integer, here boolean) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if here then update together.seats s set seen = now() where s.key = player; end if;
  return together.look(player, round, since);
end $$;

-- Whoever has been there the longest starts the game, with everybody who is there.
create function public.start_room(player uuid) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me together.seats;
  room together.rooms;
begin
  select * into me from together.seats s where s.key = player;
  select * into room from together.rooms r where r.id = me.room for update;
  if room.id is null then return null; end if;
  if room.luck is null and me.round = room.round
    and me.seat = together.first(room.id, room.round)
    and (select count(*) from together.seats s where s.room = room.id and s.round = room.round) >= 2 then
    delete from together.seats s where s.room = room.id and s.round < room.round;
    delete from together.moves m where m.room = room.id;
    update together.rooms r set luck = together.draw() where r.id = room.id;
  end if;
  update together.seats s set seen = now() where s.key = player;
  return together.look(player, room.round, 0);
end $$;

-- step: how many moves this player has made so far. The same move sent twice, because the answer got lost, counts once.
-- Up to 89 the moves belong to each game. 91 is "I am back", and from 100 on the game plays for that seat, if nobody has been there for a while.
create function public.make_move(player uuid, round integer, what integer, step integer, since integer) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me together.seats;
  room together.rooms;
  made integer;
begin
  select * into me from together.seats s where s.key = player;
  select * into room from together.rooms r where r.id = me.room for update;
  if room.id is null then return null; end if;
  update together.seats s set seen = now() where s.key = player;
  select count(*) into made from together.moves m where m.room = room.id;
  if room.luck is not null and make_move.round = room.round and made < 900
    and step = (select count(*) from together.moves m where m.room = room.id and m.seat = me.seat)
    and (what between 1 and 89 or what = 91 or (what between 100 and 103 and since = made and what - 100 <> me.seat
      and exists (select from together.seats s where s.room = room.id and s.seat = what - 100 and s.seen < now() - interval '35 seconds'))) then
    insert into together.moves (room, n, seat, what, luck) values (room.id, made + 1, me.seat, make_move.what, together.draw());
  end if;
  return together.look(player, make_move.round, since);
end $$;

-- Before the game starts, the seat is free again. After that it is kept for whoever left, and the game plays for them (move 90).
-- closing: the page went away, perhaps only for a moment, as when it is loaded again. The invitation still works, even if nobody
-- is left, and in a game there are 15 seconds to come back before the others may play for that seat.
create function public.leave_room(player uuid, closing boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me together.seats;
  room together.rooms;
begin
  select * into me from together.seats s where s.key = player;
  select * into room from together.rooms r where r.id = me.room for update;
  if room.id is null then return; end if;
  if room.luck is null then
    delete from together.seats s where s.key = player;
    if not closing and not exists (select from together.seats s where s.room = room.id) then delete from together.rooms r where r.id = room.id; end if;
  elsif closing then
    update together.seats s set seen = least(s.seen, now() - interval '20 seconds') where s.key = player;
  else
    update together.seats s set seen = '-infinity' where s.key = player;
    insert into together.moves (room, n, seat, what, luck)
      select room.id, count(*) + 1, me.seat, 90, together.draw() from together.moves m where m.room = room.id having count(*) < 900;
  end if;
end $$;

-- After a game, whoever says yes goes back to the waiting room.
create function public.play_again(player uuid) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me together.seats;
  room together.rooms;
begin
  select * into me from together.seats s where s.key = player;
  select * into room from together.rooms r where r.id = me.room for update;
  if room.id is null then return null; end if;
  if me.round = room.round and room.luck is not null then
    update together.rooms r set round = room.round + 1, luck = null where r.id = room.id returning * into room;
  end if;
  update together.seats s set round = room.round, came = now(), seen = now() where s.key = player and s.round < room.round and room.luck is null;
  return together.look(player, room.round, 0);
end $$;

revoke execute on function public.open_room, public.join_room, public.see_room, public.start_room, public.make_move, public.leave_room, public.play_again from public, anon, authenticated;
grant execute on function public.open_room, public.join_room, public.see_room, public.start_room, public.make_move, public.leave_room, public.play_again to anon;

-- Every hour, whatever is 20 hours old is erased, even if nobody plays.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('erase-rooms', '17 * * * *', $$select together.erase_old(); delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
