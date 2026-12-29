-- PoLiteracy tables. Ballot content is public to read. Personal data is private to its owner.

create table sources (
  url text primary key,
  title text not null,
  publisher text not null,
  kind text not null check (kind in ('Election office', 'Government record', 'Candidate site', 'Campaign finance filing')),
  checked_on date not null,
  is_sample boolean not null default false
);

create table jurisdictions (
  zip text primary key check (zip ~ '^[0-9]{5}$'),
  city text not null,
  county text not null,
  state text not null,
  districts text[] not null default '{}'
);

create table elections (
  id text primary key,
  zips text[] not null,
  name text not null,
  level text not null check (level in ('local', 'state', 'national')),
  election_day date not null,
  registration_deadline date not null,
  early_voting_start date not null,
  early_voting_end date not null,
  mail_request_deadline date not null,
  mail_return_deadline date not null,
  has_ballot boolean not null default false,
  note text not null default '',
  lookup_url text not null references sources (url),
  source_url text not null references sources (url),
  ballot_source_url text not null references sources (url),
  polling_places jsonb not null default '[]',
  check (early_voting_start <= early_voting_end and early_voting_end <= election_day)
);

create table offices (
  id text primary key,
  zips text[] not null,
  election_id text references elections (id) on delete set null,
  level text not null check (level in ('local', 'state', 'national')),
  name text not null,
  area text not null,
  term text not null,
  ballot_order int not null,
  what_it_does text not null,
  daily_life jsonb not null default '[]',
  next_vote text,
  source_url text not null references sources (url)
);

create table candidates (
  id text primary key,
  office_id text not null references offices (id) on delete cascade,
  name text not null,
  party text not null,
  incumbent boolean not null default false,
  ballot_order int not null,
  occupation text not null,
  background text not null,
  experience jsonb not null default '[]',
  website text not null,
  social jsonb not null default '[]',
  funding jsonb not null,
  source_url text not null references sources (url)
);

create table issues (
  id text primary key,
  name text not null,
  statement text not null,
  plain text not null,
  sort_order int not null
);

create table candidate_positions (
  candidate_id text not null references candidates (id) on delete cascade,
  issue_id text not null references issues (id) on delete cascade,
  spectrum_value int not null check (spectrum_value between 1 and 10),
  summary text not null,
  source_url text not null references sources (url),
  primary key (candidate_id, issue_id)
);

create table key_votes (
  id text primary key,
  candidate_id text not null references candidates (id) on delete cascade,
  voted_on date not null,
  title text not null,
  what text not null,
  vote text not null check (vote in ('Yes', 'No', 'Absent')),
  outcome text not null,
  source_url text not null references sources (url)
);

create table ballot_measures (
  id text primary key,
  election_id text not null references elections (id) on delete cascade,
  letter text not null,
  title text not null,
  level text not null check (level in ('local', 'state', 'national')),
  area text not null,
  ballot_order int not null,
  passes_with text not null,
  summary text not null,
  yes_effect text not null,
  no_effect text not null,
  pros text[] not null,
  cons text[] not null,
  impacts jsonb not null default '[]',
  sources text[] not null check (cardinality(sources) > 0)
);

-- Personal data -------------------------------------------------------------

create table user_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  zip text,
  impact_opt_in boolean not null default false,
  income text,
  gender text,
  race text,
  updated_at timestamptz not null default now(),
  -- The database itself refuses these details unless the person opted in.
  constraint details_need_opt_in check (impact_opt_in or (income is null and gender is null and race is null))
);

create table quiz_responses (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  issue_id text not null references issues (id) on delete cascade,
  value int not null check (value between 1 and 10),
  primary key (user_id, issue_id)
);

create table user_saved_ballot (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id text not null,
  choice text not null,
  primary key (user_id, item_id)
);

-- Daily question count per visitor, so the assistant cannot run up a large bill.
-- The visitor is stored as a one-way hash that changes every day.
create table ask_usage (
  day date not null default current_date,
  visitor text not null,
  questions int not null default 0,
  primary key (day, visitor)
);

create function claim_question(p_visitor text, p_per_visitor int, p_total int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  delete from ask_usage where day < current_date - 1;
  insert into ask_usage (visitor, questions) values (p_visitor, 1)
    on conflict (day, visitor) do update set questions = ask_usage.questions + 1
    returning questions into used;
  return used <= p_per_visitor
    and (select sum(questions) from ask_usage where day = current_date) <= p_total;
end $$;
revoke all on function claim_question from public, anon, authenticated;
grant execute on function claim_question to service_role;

-- Access rules ----------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array['sources', 'jurisdictions', 'elections', 'offices', 'candidates', 'issues', 'candidate_positions', 'key_votes', 'ballot_measures'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "Anyone can read" on %I for select to anon, authenticated using (true)', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select on %I to anon, authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
  foreach t in array array['user_profiles', 'quiz_responses', 'user_saved_ballot'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "Owner only" on %I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
  end loop;
end $$;
alter table ask_usage enable row level security;
revoke all on ask_usage from anon, authenticated;
grant all on ask_usage to service_role;
