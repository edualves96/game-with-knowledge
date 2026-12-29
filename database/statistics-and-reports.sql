-- The totals of each game, and the problems and ideas people tell us about. Run it after statistics.sql, and again whenever a page or a game is
-- added to the site. Running it again is safe: the numbers, the reports and your secret code stay as they are.

create or replace function statistics.is_game(game text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(game in ('town', 'football', 'postcards', 'street', 'island', 'footprint', 'express', 'whales', 'lighthouse'), false);
$$;

-- What people write in the menu of each game, about a mistake, and on the page about us, with an idea. Only whoever has the secret code can read it,
-- and nothing says who wrote it. It is erased when you mark it as solved, or after 180 days.
create table if not exists statistics.reports (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  game text not null,             -- a game, or 'site' for what comes from the page about us
  kind text not null,             -- question, look, broken, other or idea
  words text not null,            -- what the person wrote
  question text,                  -- the last question on their screen, if they agreed to send it
  language text not null,
  device text not null            -- the size of the screen, the browser and the system, such as "390 x 844, Safari, iOS"
);
create index if not exists reports_at on statistics.reports (at);
alter table statistics.reports enable row level security;

/* What the site may ask */

create or replace function public.count_visit(zone text, device text, language text, source text, page text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
  place text := zone;
  landed text := page;
begin
  if device is null or device not in ('phone', 'tablet', 'computer')
    or language is null or language not in ('pt', 'en')
    or source is null or source not in ('direct', 'app', 'google', 'bing', 'search', 'youtube', 'facebook', 'instagram', 'whatsapp', 'tiktok', 'reddit', 'x', 'github', 'other')
    or page is null
  then raise exception 'Unknown visit'; end if;
  -- A page made after this file counts as "other", so no visit is lost.
  if page not in ('home', 'town', 'football', 'postcards', 'street', 'island', 'footprint', 'express', 'whales', 'lighthouse', 'learn', 'teachers', 'questions', 'about', 'privacy') then landed := 'other'; end if;

  -- Someone could send false visits. This keeps a bad day from filling the database.
  if exists (select from statistics.counts c where c.day = today and c.what = 'visit' and c.times >= 20000) then return; end if;
  if place is null or length(place) > 40 or place !~ '^[A-Z][A-Za-z_]+(/[A-Za-z0-9_+-]+){1,2}$'
    or (select count(*) from statistics.counts c where c.day = today and c.what = 'zone') >= 450 then place := 'unknown'; end if;

  insert into statistics.counts as c (day, what, value, times)
    values (today, 'visit', 'all', 1), (today, 'zone', place, 1), (today, 'device', device, 1),
      (today, 'language', language, 1), (today, 'source', source, 1), (today, 'page', landed, 1)
    on conflict (day, what, value) do update set times = c.times + 1;
end $$;

create or replace function public.count_game(game text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
begin
  if not statistics.is_game(game) then raise exception 'Unknown game'; end if;
  insert into statistics.counts as c (day, what, value, times) values (today, 'game', game, 1)
    on conflict (day, what, value) do update set times = c.times + 1 where c.times < 50000;
end $$;

-- Adds what happened in a game to the totals of today: questions asked, the ones answered right, the seconds it was played,
-- and the games with friends that began. js/visit.js adds it up and sends it when the page goes out of sight.
create or replace function public.count_play(game text, asked integer, correct integer, seconds integer, friends integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
begin
  if not statistics.is_game(game)
    or asked is null or asked not between 0 and 2000 or correct is null or correct not between 0 and 2000
    or seconds is null or seconds not between 0 and 43200 or friends is null or friends not between 0 and 200
  then raise exception 'Unknown play'; end if;
  insert into statistics.counts as c (day, what, value, times)
    select today, news.what, game, news.times
    from (values ('asked', asked), ('correct', correct), ('seconds', seconds), ('friends', friends)) news (what, times) where news.times > 0
    on conflict (day, what, value) do update set times = c.times + excluded.times where c.times < 100000000;
end $$;

-- Keeps one report. Nobody has to sign in to send one, so there is a limit for all of them together.
create or replace function public.report_problem(game text, kind text, words text, question text, language text, device text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (statistics.is_game(game) or coalesce(game = 'site', false)) or kind is null or kind not in ('question', 'look', 'broken', 'other', 'idea')
    or words is null or length(trim(words)) < 3 or length(words) > 500 or length(question) > 500
    or language is null or language not in ('pt', 'en') or device is null or length(device) > 80
  then raise exception 'Unknown report'; end if;
  if (select count(*) from statistics.reports r where r.at > now() - interval '10 minutes') >= 30
    or (select count(*) from statistics.reports) >= 2000 then raise exception 'Too many reports'; end if;
  insert into statistics.reports (game, kind, words, question, language, device)
    values (report_problem.game, report_problem.kind, trim(report_problem.words), nullif(trim(report_problem.question), ''), report_problem.language, report_problem.device);
end $$;

/* What only the secret code opens */

create or replace function statistics.is_owner(code text) returns boolean language sql stable set search_path = '' as $$
  select code is not null and exists (select from statistics.owner o where o.code = sha256(convert_to(is_owner.code, 'UTF8')));
$$;

create or replace function public.show_statistics(code text, days integer) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
  first date := today - least(greatest(coalesce(days, 30), 1), 366) + 1;
begin
  if not statistics.is_owner(code) then return null; end if;
  return json_build_object(
    'today', today,
    'first', first,
    'since', (select min(c.day) from statistics.counts c),
    'ever', (select coalesce(sum(c.times), 0) from statistics.counts c where c.what = 'visit'),
    'daily', (select coalesce(json_agg(json_build_object('day', c.day, 'times', c.times) order by c.day), '[]') from statistics.counts c where c.what = 'visit' and c.day >= first),
    'totals', (select coalesce(json_agg(t), '[]') from (
      select c.what, c.value, sum(c.times) as times from statistics.counts c where c.what <> 'visit' and c.day >= first group by c.what, c.value order by 3 desc, 2) t),
    'players', (select count(*) from ranking.players),
    'answers', (select coalesce(sum(p.points), 0) / 10 from ranking.players p),
    'games', (select coalesce(json_agg(json_build_array(c.day, c.value, c.times) order by c.day), '[]') from statistics.counts c where c.what = 'game' and c.day >= first),
    'played', (select min(c.day) from statistics.counts c where c.what = 'asked'), -- since when questions and time are counted
    'reports', (select coalesce(json_agg(r order by r.id desc), '[]') from (
      select r.id, r.at, r.game, r.kind, r.words, r.question, r.language, r.device from statistics.reports r order by r.id desc limit 200) r)
  );
end $$;

-- Erases a report that is solved. The answer is whether the code was right.
create or replace function public.solve_report(code text, report bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not statistics.is_owner(code) then return false; end if;
  delete from statistics.reports r where r.id = report;
  return true;
end $$;

revoke execute on function public.count_visit, public.count_game, public.count_play, public.report_problem, public.show_statistics, public.solve_report from public, anon, authenticated;
grant execute on function public.count_visit, public.count_game, public.count_play, public.report_problem, public.show_statistics, public.solve_report to anon;

-- Every day, whatever people wrote more than 180 days ago is erased, even if nobody looks.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('erase-reports', '23 4 * * *', $$delete from statistics.reports where at < now() - interval '180 days'$$);

select 'Done: each game has its numbers, and mistakes and ideas can arrive' as statistics;
