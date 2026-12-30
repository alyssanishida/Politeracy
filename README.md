# PoLiteracy

A nonpartisan voter-information app: key dates, a sample ballot in plain English, candidate profiles, a step-by-step voting plan, an issue quiz, and an assistant that explains but never tells anyone how to vote.

**All content is real U.S. data, checked on December 29 and 30, 2026.** A fact goes in only when at least two sources agree on it. The exceptions are labeled in the app: a campaign's own written answers, and opinions with the name of the person who holds them.

| What | Where it works |
| --- | --- |
| My ballot, dates, state voting rules, members of Congress, governor, votes, integrity checks, quiz, map | Every U.S. ZIP code |
| Races with candidate names | Chicago (full ballot), plus 2027 statewide races and big-city mayors where two sources agree |
| Measures | Chicago's three questions and the statewide questions set for 2027 so far (Oklahoma and Louisiana) |
| Early voting pins on the map | Chicago |

The data is a snapshot. Candidate lists, court cases, and voting places will change.

## Run it

```sh
npm install
npm run dev        # open the address it prints
npm test           # alignment, dates, data checks, assistant rules
npm run typecheck
npm run build      # website files in dist/
npm run build -- --mode preview   # one self-contained file in dist-preview/
```

## Two formats: website and phone app

Both formats share the same data, quiz math, and wording. `src/lib/format.ts` says which one is being built, and `src/app` holds the parts only the phone app has: bottom tabs, a back button, slide-up panels, and its own welcome, ballot, and map screens.

```sh
npm run dev:app      # try the phone app
npm run build:app    # phone app files in dist-app/
npm run build -- --mode app-preview   # one self-contained file in dist-app-preview/
```

Put `dist-app` at the root of its own address, such as `app.example.com`. People can then open it on a phone and choose **Add to Home Screen** to get an icon and a full-screen app. It needs an internet connection to open, and it is not in the App Store or Google Play.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/pages` | One file per screen |
| `src/components/ui.tsx` | Buttons, cards, sliders, spectrum bars |
| `src/index.css` | Colors, type, and foil |
| `src/data/repository.ts` | The one interface between screens and data |
| `src/data/us` | Real U.S. data, with every source listed in `sources.ts` |
| `src/data/us/congress.json`, `zips.json`, `counties.json`, `chicago-map.json` | Data files made by `scripts/data` |
| `src/data/us/races.ts`, `local.ts` | 2027 races, and who represents each ZIP code |
| `src/data/place.ts` | Turns a ZIP code into a ballot or a state's rules |
| `src/lib/quick.ts` | The quick ballot and copied notes |
| `src/lib/reading.ts` | The reading-level estimate |
| `src/lib/alignment.ts`, `match.ts` | How the quiz score is worked out, and who is compared |
| `src/pages/VotingMap.tsx`, `src/lib/geo.ts` | The map. It is drawn from our own files, so no map service learns where someone looked |
| `supabase/functions/_shared/assistant.ts` | The assistant's neutrality rules |

To use a real civic-data service, write a new file that implements `Repository` and return it from `src/data/index.ts`.

## Update the data

`scripts/data` holds the Python scripts that build the data files. Each one lists the downloads it needs at the top. Votes come from Voteview and are kept only where they match the official House and Senate records. District lines are the Census files for the Congress that starts in January 2027. County outlines come from [us-atlas](https://github.com/topojson/us-atlas) (ISC license, Michael Bostock).

## Turn on exact voting places

Google's Civic Information API gives the voting places for a street address, in the weeks before an election. Get a free key, limit it to your site's address, and set `VITE_GOOGLE_CIVIC_KEY` before you build. The map then shows an address box that says the address goes to Google. It needs a real website, because the shared demo page can't call other sites. We tested how the reply is read, but not the live service.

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
- Candidates appear in ballot order, or by last name when that is not set. Quiz results start in that order too, and sort by match only when the person turns that on.
- There is no single integrity score. Each check stands alone, says what it can't show, and leaves out open cases.
- Group ratings always say what the group wants, and each officeholder gets ratings from more than one side.
- The app shows words next to votes but never says whether they match.
- Plain summaries stay at an 8th-grade level or below. A test checks this.
- Income, gender, and race are saved only after someone opts in. The database enforces this too.
