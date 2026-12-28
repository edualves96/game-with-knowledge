-- The pages and the games of the site: this lets the statistics count the visits that start in each page, and the games opened. Run it after statistics.sql,
-- and again whenever a page or a game is added here. The last four games are still being made: they are here so that this runs once for all of them. It only replaces two functions, so the numbers and your secret code stay as they are.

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
  if game is null or game not in ('town', 'football', 'postcards', 'street', 'island', 'footprint', 'express', 'whales', 'lighthouse') then raise exception 'Unknown game'; end if;
  insert into statistics.counts as c (day, what, value, times) values (today, 'game', game, 1)
    on conflict (day, what, value) do update set times = c.times + 1 where c.times < 50000;
end $$;

select 'Done: the new pages and games count too' as statistics;
