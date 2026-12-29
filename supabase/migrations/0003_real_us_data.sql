-- Real U.S. data: wards, state coverage, reported records, and group facts.
-- State voting rules ship with the app, so this database only holds places with a full ballot.
-- Earlier rows were made up for a demo, so they are cleared first. Load supabase/seed.sql afterwards.
truncate sources, jurisdictions, elections, offices, candidates, issues, candidate_positions, key_votes, ballot_measures, group_ratings, guide_steps, glossary, quiz_responses, user_saved_ballot cascade;

alter table sources drop column is_sample, drop constraint sources_kind_check,
  add constraint sources_kind_check check (kind in ('Election office', 'Government record', 'Candidate site', 'News report', 'Voter guide', 'Research'));
alter table jurisdictions drop column districts, add column wards int not null default 0;
alter table elections drop column has_ballot, drop column source_url,
  add column source_urls text[] not null check (cardinality(source_urls) > 0),
  add column runoff_day date, add column date_notes jsonb not null default '{}', add column ballot_note text not null default '';
alter table offices add column by_ward boolean not null default false;
alter table candidates drop column social, alter column website drop not null, alter column funding drop not null,
  add column ward text, add column record jsonb not null default '[]', add column status text not null default '';
alter table candidate_positions alter column spectrum_value type numeric;
alter table ballot_measures drop column impacts, add column who text not null, add column who_source text references sources (url);
alter table guide_steps rename column state to city;
alter table user_profiles add column ward text;

create table group_facts (
  city text not null,
  "group" text not null check ("group" in ('income', 'gender', 'race')),
  value text not null,
  title text not null,
  relates_to text not null,
  text text not null,
  source_url text not null references sources (url),
  primary key (city, "group", value, title)
);
alter table group_facts enable row level security;
create policy "Anyone can read" on group_facts for select to anon, authenticated using (true);
revoke all on group_facts from anon, authenticated;
grant select on group_facts to anon, authenticated;
grant all on group_facts to service_role;
