# PoLiteracy

A nonpartisan voter-information app: key dates, a sample ballot in plain English, candidate profiles, a step-by-step voting plan, an issue quiz, and an assistant that explains but never tells anyone how to vote.

**All content is real U.S. data, checked on December 29, 2026.** Chicago ZIP codes get the full February 23, 2027 ballot. Every other U.S. ZIP code gets its state's voting rules and next elections, but no ballot yet. The data is a snapshot: petition challenges were still open, so check it against the Chicago Board of Election Commissioners before you share it.

## Run it

```sh
npm install
npm run dev        # open the address it prints
npm test           # alignment, dates, data checks, assistant rules
npm run typecheck
npm run build      # website files in dist/
npm run build -- --mode preview   # one self-contained file in dist-preview/
```

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/pages` | One file per screen |
| `src/components/ui.tsx` | Buttons, cards, sliders, spectrum bars |
| `src/index.css` | Colors, type, and foil |
| `src/data/repository.ts` | The one interface between screens and data |
| `src/data/us` | Real U.S. data, with every source listed in `sources.ts` |
| `src/data/place.ts` | Turns a ZIP code into a ballot or a state's rules |
| `src/lib/quick.ts` | The quick ballot and copied notes |
| `src/lib/reading.ts` | The reading-level estimate |
| `src/lib/alignment.ts` | How the quiz score is worked out |
| `supabase/functions/_shared/assistant.ts` | The assistant's neutrality rules |

To use a real civic-data service, write a new file that implements `Repository` and return it from `src/data/index.ts`.

## Turn on Supabase

1. Create a Supabase project, then run `supabase link` and `supabase db push`.
2. Load the data by running `supabase/seed.sql` in the SQL editor. Run `npm run seed` after you edit `src/data/us` to rebuild that file.
3. Copy `.env.example` to `.env` and fill in the project URL and anon key.
4. In Supabase, under Authentication, add your site's address to the redirect list. People sign in with an emailed link.
5. For the assistant: `supabase secrets set ANTHROPIC_API_KEY=... SITE_ORIGIN=https://your-site`, then `supabase functions deploy ask`.

The assistant uses Claude Opus 5.6, which needs 30-day data retention. If it refuses a question for safety reasons, the request falls back to another Claude model. Each visitor can ask 40 questions a day, and the whole site 2,000. Set `ASK_DAILY_TOTAL` to change the second number.

The tables and access rules were tested on a local Postgres 16 database, and the function was type-checked. Neither has run on a live Supabase project yet.

## Rules to keep

- Every claim has a source link. The database rejects a position, vote, or measure without one.
- Red and blue are for the interface: red for deadlines and alerts, blue for things you can use. Decoration always holds both colors at once. Never use either for a party, a candidate, or YES/NO.
- Candidates always appear in ballot order, never ranked by quiz score.
- Group ratings always say what the group wants, and each officeholder gets ratings from more than one side.
- The app shows words next to votes but never says whether they match.
- Plain summaries stay at an 8th-grade level or below. A test checks this.
- Income, gender, and race are saved only after someone opts in. The database enforces this too.
