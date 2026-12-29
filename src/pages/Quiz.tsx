import { useEffect, useRef, useState } from 'react'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Card, LinkButton, Notice, PageTitle, Slider, SpectrumBar, TextLink } from '../components/ui'
import { useAppData, useBallot } from '../data/AppData'
import { MIN_SHARED_ISSUES, alignment } from '../lib/alignment'
import { go } from '../lib/router'

const NOT_ENDORSEMENT = 'This is an information tool, not an endorsement. A higher number does not mean you should vote for someone. It leaves out experience, character, and anything we did not ask about.'

export function Quiz() {
  const issues = [...useBallot().issues].sort((a, b) => a.sort_order - b.sort_order)
  const { user, update } = useAppData()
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
    <Page>
      <PageTitle intro="Say how much you agree with each statement. Skip any you like. Then see how your answers line up with each candidate’s stated positions." sticker={<Sticker symbol="scale" text="KNOW YOUR OWN VIEWS" />}>Where do you stand?</PageTitle>
      <Card as="section" className="grid lg:grid-cols-[16rem_1fr]">
        <div className="flex items-end justify-between gap-4 border-b border-line bg-raised px-5 py-4 text-ink lg:flex-col lg:items-start lg:border-r lg:border-b-0 lg:p-6">
          <p className="flex items-end gap-2 lg:block"><span className="numeral block text-6xl lg:text-[9rem]">{index + 1}</span><span className="block text-xl leading-none font-semibold lg:mt-3">of {issues.length}</span></p>
          <p className="text-right lg:text-left"><b>{answered}</b> answered</p>
        </div>
        <div className="flex flex-col p-5 sm:p-8">
          <div className="mb-4 sm:mb-8 sm:min-h-48">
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
          <div className="mt-6 flex flex-wrap gap-3 border-t sm:gap-4 border-line pt-6">
            <Button tone="white" className="px-4" disabled={index === 0} onClick={() => move(index - 1)}>Back</Button>
            <Button tone="white" className="px-4" onClick={skip}>Skip</Button>
            <Button className="ml-auto" disabled={value === null} onClick={() => move(index + 1)}>{last ? 'See results' : 'Next'}</Button>
          </div>
        </div>
      </Card>
      <div><p className="text-dim">Every statement is word for word from a survey that Chicago Explainer sent to the campaigns for mayor.</p><SourceLink url="https://chicagoexplainer.com/voter-match/mayor-results" /></div>
      {answered >= MIN_SHARED_ISSUES && !last && <p><TextLink to="results">See results so far</TextLink></p>}
      <Notice title="Your answers are private">They stay with you. We do not share them with campaigns, and the Ask panel does not see them. {NOT_ENDORSEMENT}</Notice>
    </Page>
  )
}

export function Results() {
  const { offices, candidates, positions, issues } = useBallot()
  const { user, update } = useAppData()
  const answered = Object.keys(user.quiz).length
  if (answered < MIN_SHARED_ISSUES) {
    return <Page><PageTitle intro={`Answer at least ${MIN_SHARED_ISSUES} statements to see how your views line up.`}>Your results</PageTitle><LinkButton to="quiz">{answered ? 'Keep going' : 'Start the quiz'}</LinkButton></Page>
  }
  const issueOf = (id: string) => issues.find((i) => i.id === id)!
  return (
    <Page>
      <PageTitle intro={`Based on your ${answered} ${answered === 1 ? 'answer' : 'answers'}. Candidates are in ballot order, not ranked.`} sticker={<Sticker plain symbol="star" text="ONLY YOU DECIDE" />}>Your results</PageTitle>
      <Notice title="Not an endorsement">{NOT_ENDORSEMENT}</Notice>
      <details className="border border-line rounded-box bg-panel">
        <summary className="min-h-14 px-4 py-3 text-lg font-semibold">How the score works</summary>
        <div className="max-w-3xl space-y-3 border-t border-line p-4">
          <p>For each issue, we compare your number with the candidate’s number. The same number is a 100% match. Opposite ends of the scale, 1 and 10, are a 0% match. Each step apart takes off about 11 points.</p>
          <p>Alignment % is the average of those matches. An issue you marked “More” counts twice, and “Less” counts half. For example, if you say 8 and a candidate is at 6, that issue is a 78% match.</p>
          <p>We leave out questions you skipped and issues where we found no public position. We need at least {MIN_SHARED_ISSUES} shared issues to show a score. Because of that, two scores in one race may be based on different issues.</p>
          <p>Seven campaigns answered these statements in writing for Chicago Explainer. We turn each answer into a number: strongly disagree is 1, disagree is 3, neutral is 5.5, agree is 8, and strongly agree is 10.</p>
          <p>For campaigns that did not answer, we use news reports and campaign sites. A clear yes counts as 8 and a clear no as 3. If we could not find a clear position, we leave it blank.</p>
        </div>
      </details>
      {offices.filter((o) => o.election_id && candidates.some((c) => c.office_id === o.id && positions.some((p) => p.candidate_id === c.id))).map((office) => (
        <section key={office.id}>
          <h2 className="display text-5xl">{office.name}</h2>
          <p className="mt-1 text-lg">{office.area}</p>
          <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-2">
            {candidates.filter((c) => c.office_id === office.id).sort((a, b) => a.ballot_order - b.ballot_order).map((c) => {
              const result = alignment(user.quiz, positions.filter((p) => p.candidate_id === c.id), user.weights)
              return (
                <Card as="article" key={c.id} className="p-5 sm:p-6">
                  <h3 className="text-2xl"><a className="underline decoration-2 underline-offset-4" href={`#candidate-${c.id}`}>{c.name}</a></h3>
                  {result.percent === null
                    ? <p className="mt-4 text-lg font-medium">Not enough shared issues for a score.</p>
                    : <p className="mt-5 flex flex-wrap items-end gap-3"><span className="numeral text-8xl sm:text-9xl">{result.percent}%</span><span className="font-semibold leading-tight">Alignment</span></p>}
                  <p className="mt-4">Based on {result.issues.length} of your {answered} answers.</p>
                  <details className="mt-4 border border-line rounded-box">
                    <summary className="min-h-12 px-4 py-2.5 font-semibold">Issue by issue<span className="sr-only"> for {c.name}</span></summary>
                    <ul className="border-t border-line">
                      {result.issues.map((r) => (
                        <li key={r.issue_id} className="border-b border-line p-4 last:border-b-0">
                          <div className="flex justify-between gap-4"><span className="font-semibold">{issueOf(r.issue_id).name}</span><b>{Math.round(r.match)}% match{(user.weights[r.issue_id] ?? 1) !== 1 && (user.weights[r.issue_id] === 2 ? ', counts twice' : ', counts half')}</b></div>
                          <p className="mb-2 text-base">“{issueOf(r.issue_id).statement}”</p>
                          <SpectrumBar marks={[{ label: c.name, value: r.candidate }, { label: 'You', value: r.you, you: true }]} />
                        </li>
                      ))}
                      {result.missing.length > 0 && <li className="bg-raised p-4"><b>No public position found:</b> {result.missing.map((m) => issueOf(m).name).join(', ')}.</li>}
                    </ul>
                  </details>
                </Card>
              )
            })}
          </div>
        </section>
      ))}
      <p className="font-mono text-sm">On each scale, the solid marker is the candidate and the outlined one is you. We found no positions on these statements in the other races.</p>
      <div className="flex flex-wrap gap-4">
        <LinkButton to="quiz" tone="white">Change my answers</LinkButton>
        <Button tone="red" onClick={() => update({ quiz: {}, weights: {} })}>Delete my answers</Button>
      </div>
    </Page>
  )
}
