-- Second sources, deeper measures, and quiz answers about votes in Congress.
-- Facts for the whole country (Congress, ZIP codes, 2027 races, statewide questions) ship with the app.
-- Earlier rows did not have a second source, so they are cleared first. Load supabase/seed.sql afterwards.
truncate sources, jurisdictions, elections, offices, candidates, issues, candidate_positions, key_votes, ballot_measures, group_ratings, guide_steps, glossary, group_facts cascade;

alter table candidates add column also text[] not null default '{}';
alter table candidate_positions add column also text[] not null default '{}';
alter table ballot_measures
  add column state text, add column vote_day date not null, add column status text not null default '',
  add column if_passes text[] not null default '{}', add column if_fails text[] not null default '{}',
  add column voices jsonb not null default '[]', add column groups jsonb not null default '[]';

-- The Congress statements are not rows in `issues`, so saved answers can no longer point there.
alter table quiz_responses drop constraint if exists quiz_responses_issue_id_fkey;
