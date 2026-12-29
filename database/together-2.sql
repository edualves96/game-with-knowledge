-- Playing together in more games. It runs after together.sql, and running it again changes nothing.
-- The database still knows no rules. It only checks that a room is for one of the games of the site.

alter table together.rooms drop constraint if exists rooms_game_check;
alter table together.rooms add constraint rooms_game_check
  check (game in ('street', 'postcards', 'football', 'island', 'footprint', 'express', 'whales'));

select 'Done: more games can be played with friends' as together;
