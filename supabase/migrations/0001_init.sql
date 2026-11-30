-- Heckler schema: comedian personas, the jokes they tell, and ratings from players.

create table if not exists personas (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  style text not null,            -- how this comedian talks, passed to the model
  created_at timestamptz not null default now()
);

create table if not exists replies (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references personas(id) on delete cascade,
  prompt text not null,
  reply text not null,
  rating int not null default 0,  -- sum of votes: +1 / -1
  created_at timestamptz not null default now()
);

create table if not exists votes (
  reply_id uuid not null references replies(id) on delete cascade,
  voter text not null,            -- anonymous id kept in the browser
  vote int not null check (vote in (-1, 1)),
  primary key (reply_id, voter)
);

alter table personas enable row level security;
alter table replies enable row level security;
alter table votes enable row level security;

-- Anyone may read personas and replies. Writes go through the edge function (service role).
create policy "read personas" on personas for select using (true);
create policy "read replies" on replies for select using (true);
create policy "anyone votes" on votes for insert with check (true);

insert into personas (name, style) values
  ('The Heckler', 'Sharp, sarcastic, and merciless about bad ideas, never about a person's identity. Short lines. Punchy callbacks.'),
  ('The Roastmaster', 'Big stage energy, rapid roasts of the situation, never of protected traits. Confident, theatrical.')
on conflict (name) do nothing;
