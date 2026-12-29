-- Voting guide, word list, group ratings, measure tools, and quiz weights.

alter table ballot_measures add column official_text text not null default '', add column calculator jsonb;
alter table key_votes add column issue_id text references issues (id) on delete set null;
alter table quiz_responses add column weight numeric not null default 1 check (weight in (0.5, 1, 2));
alter table user_profiles add column plan jsonb;

create table group_ratings (
  id text primary key,
  candidate_id text not null references candidates (id) on delete cascade,
  group_name text not null,
  group_wants text not null,
  score int not null check (score between 0 and 100),
  year int not null,
  source_url text not null references sources (url)
);

create table guide_steps (
  id text not null,
  state text not null,
  methods text[] not null default '{}' check (methods <@ array['mail', 'early', 'election-day']),
  first_time_only boolean not null default false,
  sort_order int not null,
  title text not null,
  text text not null,
  due text check (due in ('registration_deadline', 'early_voting_start', 'early_voting_end', 'mail_request_deadline', 'mail_return_deadline', 'election_day')),
  source_url text not null references sources (url),
  primary key (state, id)
);

create table glossary (
  term text primary key,
  aliases text[] not null default '{}',
  meaning text not null,
  source_url text not null references sources (url)
);

do $$
declare t text;
begin
  foreach t in array array['group_ratings', 'guide_steps', 'glossary'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "Anyone can read" on %I for select to anon, authenticated using (true)', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select on %I to anon, authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
end $$;
