-- How the person of each player looks in the games with friends. It runs after together.sql, and running it again changes nothing.
-- A look is a number with one digit for each part (js/figure.js), such as the hat or the colour of the hair: nobody can write anything
-- with it. It is erased with the room, within a day. The database does not know what each digit means.

alter table together.seats add column if not exists look integer check (look between 0 and 9999999);

-- The same as in together.sql, with the looks.
create or replace function together.look(player uuid, round integer, since integer) returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'code', r.code, 'line', r.id, 'game', r.game, 'rules', r.rules, 'places', r.places, 'round', r.round, 'luck', r.luck,
    'seat', me.seat, 'in', me.round = r.round, 'first', together.first(r.id, r.round),
    'seats', (select coalesce(json_agg(json_build_object('seat', s.seat, 'name', s.name, 'look', s.look, 'quiet', case when s.seen = '-infinity' then 9999 else least(9999, extract(epoch from now() - s.seen)::integer) end) order by s.seat), '[]')
      from together.seats s where s.room = r.id and s.round = r.round),
    'moves', (select coalesce(json_agg(json_build_array(m.n, m.seat, m.what, m.luck) order by m.n), '[]')
      from together.moves m where m.room = r.id and (r.luck is not null or me.round < r.round) and m.n > case when look.round = me.round then coalesce(look.since, 0) else 0 end))
  from together.seats me join together.rooms r on r.id = me.room where me.key = player;
$$;

-- player: the random key of the seat, which only that device has.
create or replace function public.wear_look(player uuid, look integer) returns void language sql volatile security definer set search_path = '' as $$
  update together.seats s set look = wear_look.look where s.key = player and wear_look.look between 0 and 9999999;
$$;
revoke execute on function public.wear_look from public, anon, authenticated;
grant execute on function public.wear_look to anon;

select 'Done: friends see how each one looks' as together;
