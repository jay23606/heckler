-- Keep each reply's rating equal to the sum of its votes, so the best replies can teach the comedian.
create or replace function heck_apply_vote() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update heck_replies set rating = rating + new.vote where id = new.reply_id;
  return new;
end $$;

drop trigger if exists heck_votes_apply on heck_votes;
create trigger heck_votes_apply after insert on heck_votes
  for each row execute function heck_apply_vote();

-- Leaderboard: anyone can read the best replies.
create index if not exists heck_replies_rating_idx on heck_replies (persona_id, rating desc);
