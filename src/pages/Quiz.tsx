import { useEffect, useRef, useState } from 'react'
import { Sheet } from '../app/Sheet'
import { Page } from '../components/Shell'
import { SourceLink, Sources } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Card, LinkButton, Notice, PageTitle, Slider, SpectrumBar, TextLink, Toggle } from '../components/ui'
import { useAppData, usePlace } from '../data/AppData'
import { KEY_ISSUES, RECORD } from '../data/us/congress'
import { MIN_SHARED_ISSUES, type IssueMatch } from '../lib/alignment'
import { matchGroups, quizSets, reasons, sortMatches, type Match, type MatchGroup, type QuizSet } from '../lib/match'
import { APP } from '../lib/format'
import { go } from '../lib/router'

const NOT_ENDORSEMENT = 'This is an information tool, not an endorsement. A higher number does not mean you should vote for someone. It leaves out experience, character, and anything we did not ask about.'

export function Quiz() {
  const b = usePlace()
  const { user } = useAppData()
  const sets = quizSets(b)
  // Pick up where the person left off: the first set that still has questions.
  const [picked, setPicked] = useState(() => (sets.find((s) => s.issues.some((i) => user.quiz[i.id] === undefined)) ?? sets[0]).id)
  const set = sets.find((s) => s.id === picked)!
  const enough = matchGroups(b, user.quiz, user.weights).some((g) => g.answered >= MIN_SHARED_ISSUES)
  const next = sets[sets.indexOf(set) + 1]
  return (
    <Page>
      {APP ? <h1 tabIndex={-1} className="sr-only">Match quiz</h1> : <PageTitle intro="Say how much you agree with each statement. Skip any you like. Then see who lines up with you, and the votes or answers behind it." sticker={<Sticker symbol="scale" text="KNOW YOUR OWN VIEWS" />}>Match quiz</PageTitle>}
      {sets.length > 1 && (
        <div role="group" aria-label="Choose a quiz" className={`rounded-box grid border border-line bg-panel ${APP ? 'grid-cols-2' : 'sm:grid-cols-2'}`}>
          {sets.map((s) => (
            <button key={s.id} type="button" aria-pressed={s === set} onClick={() => setPicked(s.id)} className={`min-h-16 border-line px-5 py-3 text-left ${APP ? 'not-last:border-r' : 'not-last:max-sm:border-b sm:not-last:border-r'} ${s === set ? 'bg-ink text-void' : 'hover:bg-hover'}`}>
              <span className="block text-xl font-semibold">{s.name}</span>
              <span className="block font-mono text-sm">{s.issues.filter((i) => user.quiz[i.id] !== undefined).length} of {s.issues.length} answered</span>
            </button>
          ))}
        </div>
      )}
      <Questions key={set.id} set={set} next={next} onNext={() => setPicked(next!.id)} />
      <div>
        <p className="text-dim">{set.intro}</p>
        <SourceLink url={set.id === 'city' ? 'https://chicagoexplainer.com/voter-match/mayor-results' : RECORD.voteview.url} />
      </div>
      {enough && <p><TextLink to="results">See results so far</TextLink></p>}
      <Notice title="Your answers are private">They stay with you. We do not share them with campaigns, and the Ask panel does not see them. {NOT_ENDORSEMENT}</Notice>
    </Page>
  )
}

function Questions({ set, next, onNext }: { set: QuizSet; next?: QuizSet; onNext: () => void }) {
  const { user, update } = useAppData()
  const { issues } = set
  const firstOpen = issues.findIndex((i) => user.quiz[i.id] === undefined)
  const [index, setIndex] = useState(Math.max(firstOpen, 0))
  const statement = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  useEffect(() => { if (moved.current) statement.current?.focus({ preventScroll: true }) }, [index])

  const issue = issues[index]
  const value = user.quiz[issue.id] ?? null
  const last = index === issues.length - 1
  const answered = issues.filter((i) => user.quiz[i.id] !== undefined).length
  const move = (to: number) => { moved.current = true; if (to >= issues.length) go('results'); else setIndex(to) }
  const skip = () => {
    const { [issue.id]: _dropped, ...rest } = user.quiz
    void _dropped
    update({ quiz: rest })
    move(index + 1)
  }
  return (
    <Card as="section" className="grid lg:grid-cols-[16rem_1fr]">
      {APP ? (
        <div className="border-b border-line bg-raised px-5 pt-4 pb-3">
          <div aria-hidden className="flex gap-1">{issues.map((i, n) => <span key={i.id} className={`h-2.5 flex-1 rounded-[50%] border border-edge ${n === index ? 'border-blue bg-blue' : user.quiz[i.id] !== undefined ? 'bg-ink' : ''}`} />)}</div>
          <p className="mt-2 flex justify-between font-mono text-sm text-dim"><span>Question {index + 1} of {issues.length}</span><span>{answered} answered</span></p>
        </div>
      ) : <div className="flex items-end justify-between gap-4 border-b border-line bg-raised px-5 py-4 text-ink lg:flex-col lg:items-start lg:border-r lg:border-b-0 lg:p-6">
        <p className="flex items-end gap-2 lg:block"><span className="numeral block text-6xl lg:text-[9rem]">{index + 1}</span><span className="block text-xl leading-none font-semibold lg:mt-3">of {issues.length}</span></p>
        <p className="text-right lg:text-left"><b>{answered}</b> answered</p>
      </div>}
      <div className="flex flex-col p-5 sm:p-8">
        <div className={APP ? 'mb-3 min-h-52' : 'mb-4 sm:mb-8 sm:min-h-48'}>
          <p className="text-lg font-medium">{issue.name}</p>
          <h2 ref={statement} tabIndex={-1} className="mt-3 text-3xl sm:text-5xl">{issue.statement}</h2>
          <p className="mt-4 text-lg">{issue.plain}</p>
        </div>
        <Slider key={issue.id} label={`${issue.statement} 1 is strongly disagree, 10 is strongly agree.`} value={value} onChange={(v) => update({ quiz: { ...user.quiz, [issue.id]: v } })} low="Strongly disagree" high="Strongly agree" />
        <fieldset className="mt-6" disabled={value === null}>
          <legend className="font-medium">How much should this issue count?</legend>
          <div className="mt-2 grid grid-cols-3 border border-line rounded-box">
            {([[0.5, 'Less'], [1, 'Normal'], [2, 'More']] as const).map(([w, label]) => (
              <label key={label} className="flex min-h-12 items-center justify-center border-line bg-panel font-medium not-last:border-r has-checked:bg-ink has-checked:text-void has-disabled:bg-hover has-disabled:text-dim has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue">
                <input type="radio" name="weight" className="sr-only" checked={(user.weights[issue.id] ?? 1) === w} onChange={() => update({ weights: { ...user.weights, [issue.id]: w } })} />{label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={APP ? 'pin' : 'mt-6 flex flex-wrap gap-3 border-t sm:gap-4 border-line pt-6'}>
          <Button tone="white" className="px-4" disabled={index === 0} onClick={() => move(index - 1)}>Back</Button>
          <Button tone="white" className="px-4" onClick={skip}>Skip</Button>
          <Button className="ml-auto" disabled={value === null} onClick={() => move(index + 1)}>{last ? 'See results' : 'Next'}</Button>
        </div>
        {last && next && value !== null && <p className="mt-4"><button type="button" onClick={onNext} className="min-h-11 font-medium text-blue underline underline-offset-4">Or keep going with the {next.name} quiz</button></p>}
      </div>
    </Card>
  )
}

export function Results() {
  const b = usePlace()
  const { user, update } = useAppData()
  const groups = matchGroups(b, user.quiz, user.weights)
  const [closest, setClosest] = useState(false)
  const ready = groups.filter((g) => g.answered >= MIN_SHARED_ISSUES)
  const rest = groups.filter((g) => g.answered < MIN_SHARED_ISSUES)
  if (!ready.length) {
    const started = groups.some((g) => g.answered)
    return <Page><PageTitle intro={`Answer at least ${MIN_SHARED_ISSUES} statements in one quiz to see how your views line up.`}>Your matches</PageTitle><LinkButton to="quiz">{started ? 'Keep going' : 'Start the quiz'}</LinkButton></Page>
  }
  return (
    <Page>
      <PageTitle intro="How your answers compare with real votes and campaign answers, and why." sticker={<Sticker plain symbol="star" text="ONLY YOU DECIDE" />}>Your matches</PageTitle>
      <Notice title="Not an endorsement">{NOT_ENDORSEMENT}</Notice>
      <div className="rounded-box border border-line bg-panel px-5 py-3">
        <Toggle checked={closest} onChange={setClosest}>Show the closest match first <span className="block text-base font-normal text-dim">{closest ? 'Sorted by your answers.' : 'Now in ballot or office order, not ranked.'}</span></Toggle>
      </div>
      {ready.map((g) => <Group key={g.set.id} group={g} closest={closest} />)}
      {rest.map((g) => <Notice key={g.set.id} title={`Want to compare with ${g.set.id === 'city' ? 'people running for mayor' : 'your members of Congress'}?`}>Answer {MIN_SHARED_ISSUES - g.answered} more {g.set.name} statements. <TextLink to="quiz">Go to the quiz</TextLink></Notice>)}
      <details className="border border-line rounded-box bg-panel">
        <summary className="min-h-14 px-4 py-3 text-lg font-semibold">How the match number works</summary>
        <div className="max-w-3xl space-y-3 border-t border-line p-4">
          <p>For each issue, we compare your number with the other person’s number. The same number is a 100% match. Opposite ends of the scale, 1 and 10, are a 0% match. Each step apart takes off about 11 points.</p>
          <p>The match is the average of those. An issue you marked “More” counts twice, and “Less” counts half. For example, if you say 8 and a candidate is at 6, that issue is a 78% match.</p>
          <p><b>Members of Congress:</b> a vote is only yes or no. A vote that fits the statement counts as 10, and a vote against it counts as 1. If you pick a number in the middle, no one can be a full match on that issue.</p>
          {groups.length > 1 && <p><b>People running for mayor:</b> seven campaigns answered in writing. Strongly disagree is 1, disagree is 3, neutral is 5.5, agree is 8, and strongly agree is 10. For the others, we use a position only when two news sources report it. A clear yes counts as 8 and a clear no as 3.</p>}
          <p>We leave out questions you skipped and issues where we found no vote or position. We need at least {MIN_SHARED_ISSUES} shared issues to show a number. Because of that, two numbers may be based on different issues.</p>
        </div>
      </details>
      <div className="flex flex-wrap gap-4">
        <LinkButton to="quiz" tone="white">Change my answers</LinkButton>
        <Button tone="red" onClick={() => update({ quiz: {}, weights: {} })}>Delete my answers</Button>
      </div>
    </Page>
  )
}

function Group({ group: g, closest }: { group: MatchGroup; closest: boolean }) {
  const people = sortMatches(g.people, closest)
  return (
    <section>
      <h2 className="display text-5xl">{g.title}</h2>
      <p className="mt-1 text-lg text-dim">Based on your {g.answered} answers.</p>
      <ul className="rounded-box mt-5 border border-line bg-panel" aria-label="Match at a glance">
        {people.map((p) => APP ? <AppMatch key={p.id} person={p} set={g.set} answered={g.answered} /> : (
          <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 last:border-b-0 md:grid-cols-[18rem_1fr_9rem]">
            <span className="text-lg leading-tight font-semibold"><TextLink to={p.to}>{p.name}</TextLink></span>
            <span aria-hidden className="relative h-4 rounded-pill bg-hover max-md:order-last max-md:col-span-2"><span className="absolute inset-y-0 left-0 rounded-pill bg-ink" style={{ width: `${p.result.percent ?? 0}%` }} /></span>
            <span className="text-right">{p.result.percent === null ? <span className="text-base text-dim">Not enough to compare</span> : <><b className="numeral text-4xl">{p.result.percent}%</b><span className="sr-only"> match</span></>}</span>
          </li>
        ))}
      </ul>
      {!APP && <><h3 className="mt-10 text-3xl">Why you match or don’t</h3>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">{people.filter((p) => p.result.issues.length).map((p) => <Why key={p.id} person={p} set={g.set} answered={g.answered} />)}</div></>}
      {people.some((p) => !p.result.issues.length) && <p className="mt-5 text-lg text-dim"><b className="font-medium text-ink">Nothing to compare yet:</b> {people.filter((p) => !p.result.issues.length).map((p) => p.name).join(', ')}. {g.set.id === 'nation' ? 'They have no votes on these bills.' : 'We found no position on these statements that two sources report.'}</p>}
    </section>
  )
}

/** In the phone app, tapping a person slides up the reasons. */
function AppMatch({ person: p, set, answered }: { person: Match; set: QuizSet; answered: number }) {
  const [open, setOpen] = useState(false)
  const none = !p.result.issues.length
  return (
    <li className="border-b border-line last:border-b-0">
      <button type="button" disabled={none} aria-haspopup="dialog" onClick={() => setOpen(true)} className="w-full px-4 py-3 text-left -outline-offset-3">
        <span className="flex items-center justify-between gap-3"><span className="text-lg leading-tight font-semibold">{p.name}</span>{p.result.percent === null ? <span className="text-sm text-dim">{none ? 'Nothing to compare' : 'Too few to score'}</span> : <span className="flex items-center gap-2"><b className="numeral text-4xl">{p.result.percent}%</b><span className="sr-only"> match. See why</span><span aria-hidden className="text-2xl text-dim">›</span></span>}</span>
        {p.result.percent !== null && <span aria-hidden className="mt-2 block h-2.5 rounded-pill bg-hover"><span className="block h-full rounded-pill bg-ink" style={{ width: `${p.result.percent}%` }} /></span>}
      </button>
      {open && <Sheet title="Why you match" onClose={() => setOpen(false)}><Why person={p} set={set} answered={answered} /><LinkButton to={p.to} className="w-full">Open full profile</LinkButton></Sheet>}
    </li>
  )
}

function Why({ person: p, set, answered }: { person: Match; set: QuizSet; answered: number }) {
  const { user } = useAppData()
  const { same, between, apart } = reasons(p.result)
  const row = (r: IssueMatch) => {
    const issue = set.issues.find((i) => i.id === r.issue_id)!
    const said = p.positions.find((x) => x.issue_id === r.issue_id)!
    const weight = user.weights[r.issue_id] ?? 1
    return (
      <li key={r.issue_id} className="border-t border-line">
        <details>
          <summary className="min-h-14 list-none px-5 py-3 -outline-offset-4 hover:bg-hover [&::-webkit-details-marker]:hidden">
            <span className="flex justify-between gap-4"><b className="font-semibold">{issue.name}</b><span className="shrink-0 font-mono text-sm">{Math.round(r.match)}%{weight !== 1 && (weight === 2 ? ', counts twice' : ', counts half')}</span></span>
            <span className="mt-1 block text-dim">{said.summary}</span>
          </summary>
          <div className="space-y-3 border-t border-line bg-raised px-5 py-4">
            <p>“{issue.statement}”</p>
            <SpectrumBar marks={[{ label: p.name, value: r.candidate }, { label: 'You', value: r.you, you: true }]} />
            <Sources urls={[said.source_url, ...said.also, ...(KEY_ISSUES.find((k) => k.id === r.issue_id)?.news.map((n) => n.url) ?? [])]} />
          </div>
        </details>
      </li>
    )
  }
  const block = (title: string, list: IssueMatch[], none: string) => <div><h5 className="px-5 pt-5 pb-3 text-xl">{title}</h5>{list.length ? <ul>{list.map(row)}</ul> : <p className="px-5 pb-4 text-dim">{none}</p>}</div>
  return (
    <Card as="article">
      <header className="flex items-start justify-between gap-4 p-5">
        <div><h4 className="text-3xl">{p.name}</h4><p className="mt-1 text-dim">{p.line}</p><p className="mt-1 text-dim">{p.result.issues.length} of your {answered} answers can be compared.</p></div>
        {p.result.percent !== null && <p className="text-right"><span className="numeral block text-6xl">{p.result.percent}%</span><span className="text-base">match</span></p>}
      </header>
      {block('Where you agree', same, 'No close matches.')}
      {block('Where you differ', apart, 'No big differences.')}
      {between.length > 0 && block('Somewhere in between', between, '')}
      {p.result.missing.length > 0 && <p className="border-t border-line bg-raised px-5 py-3 text-base"><b>{set.id === 'nation' ? 'No vote on record' : 'No public position found'}:</b> {p.result.missing.map((m) => set.issues.find((i) => i.id === m)!.name).join(', ')}.</p>}
    </Card>
  )
}
