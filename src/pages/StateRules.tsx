import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Card, LinkButton, Notice, OutLink, PageTitle, Tag, TextLink } from '../components/ui'
import { COVERAGE } from '../data'
import { useAppData, usePlace } from '../data/AppData'
import { daysUntil, fullDate } from '../lib/dates'
import { go } from '../lib/router'

function ExampleBallot() {
  const { locate } = useAppData()
  return <Button tone="white" onClick={() => locate(COVERAGE.zip).then(() => go('ballot'))}>Open {COVERAGE.place}’s ballot</Button>
}

/** What any U.S. ZIP code gets: the state's real rules, the official site, and the next elections. */
export function StateRules() {
  const { rules, upcoming, place, also_in } = usePlace()
  const inState = rules.code === 'DC' ? 'D.C.' : rules.name
  return (
    <Page>
      <PageTitle intro={<>ZIP code {place.zip}, {rules.name}. <TextLink to="home">Change location</TextLink></>} sticker={<Sticker symbol="calendar" text="KNOW THE RULES" />}>Voting in {inState}</PageTitle>
      {also_in.length > 0 && <Notice title="This ZIP code crosses a state line">Part of {place.zip} is in {also_in.join(' and ')}. If you live there, its rules apply to you instead. Find them at <OutLink url="https://vote.gov/">vote.gov</OutLink>.</Notice>}
      <section aria-label="Voting rules" className="grid gap-4 md:grid-cols-2">
        {rules.rules.map((r) => <Card key={r.title} className="flex flex-col p-6"><h2 className="text-3xl">{r.title}</h2><p className="mt-3 mb-4 text-lg text-dim">{r.text}</p><div className="mt-auto"><SourceLink url={r.source_url} /></div></Card>)}
      </section>
      <section className="rounded-box foil-edge border border-line bg-raised p-6 sm:p-8">
        <h2 className="text-3xl">Check your dates and polling place</h2>
        <p className="mt-2 mb-5 max-w-2xl text-lg text-dim">Local elections can come sooner than the ones below. Rules can change too. The official site has your exact dates.</p>
        <OutLink button url={rules.office_url}>{inState} election site</OutLink>
      </section>
      <section>
        <h2 className="display text-5xl">Next big elections</h2>
        <ol className="rounded-box mt-5 border border-line bg-panel">
          {upcoming.map((e) => <li key={e.name} className="grid items-center gap-4 border-b border-line p-6 last:border-b-0 md:grid-cols-[1fr_auto]"><div><h3 className="text-2xl">{e.name}</h3><p className="font-mono text-base">{fullDate(e.election_day)}</p><p className="mt-2 text-dim">{e.note}</p><SourceLink url={e.source_url} /></div><Tag>{daysUntil(e.election_day)} days away</Tag></li>)}
        </ol>
      </section>
      <NoBallotNote />
    </Page>
  )
}

function NoBallotNote() {
  const { place } = usePlace()
  return (
    <Notice title={`We don’t have the full ballot for ${place.zip} yet`}>
      <p className="max-w-2xl">{COVERAGE.place} is the first city with its real races, candidates, and questions in the app. You can open it to see how everything works. This changes your location to {COVERAGE.place}.</p>
      <div className="mt-4"><ExampleBallot /></div>
    </Notice>
  )
}

/** Shown in place of the ballot screens when we only have the state's rules. */
export function NoBallot() {
  const { rules } = usePlace()
  return (
    <Page>
      <PageTitle intro={`This page needs a full ballot, and we do not have yours yet. We do have the voting rules for ${rules.name}.`} sticker={<Sticker symbol="page" text="MORE PLACES TO COME" />}>Not here yet</PageTitle>
      <div className="flex flex-wrap gap-3"><LinkButton to="dashboard">See {rules.name} rules</LinkButton><OutLink button url={rules.office_url}>Official election site</OutLink></div>
      <NoBallotNote />
    </Page>
  )
}
