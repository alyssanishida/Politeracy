import { useState } from 'react'
import { impactRows } from '../components/Bits'
import { Page } from '../components/Shell'
import { SourceLink } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Card, LinkButton, Notice, PageTitle, TextLink, Toggle } from '../components/ui'
import { repository } from '../data'
import { useAppData, usePlace } from '../data/AppData'
import type { ImpactProfile } from '../data/types'

const FIELDS: { key: keyof ImpactProfile; label: string; options: string[] }[] = [
  { key: 'income', label: 'Household income per year', options: ['Under $20,000', '$20,000 to $34,999', '$35,000 to $49,999', '$50,000 to $74,999', '$75,000 to $99,999', '$100,000 or more'] },
  { key: 'gender', label: 'Gender', options: ['Woman', 'Man', 'Nonbinary or another gender'] },
  { key: 'race', label: 'Race or ethnicity', options: ['American Indian or Alaska Native', 'Asian', 'Black or African American', 'Hispanic or Latino', 'Middle Eastern or North African', 'Native Hawaiian or Pacific Islander', 'White', 'More than one'] },
]
const BLANK: ImpactProfile = { income: '', gender: '', race: '' }

export function Impact() {
  const { group_facts, measures, place } = usePlace()
  const { user, impact, setImpact } = useAppData()
  const profile = impact ?? BLANK
  const [save, setSave] = useState(user.impact !== null)
  const filled = Object.values(profile).some(Boolean)
  const change = (next: ImpactProfile) => setImpact(Object.values(next).some(Boolean) ? next : null, save)
  const where = repository.mode === 'live' ? 'to your account, or to this browser if you are not signed in' : 'in this browser'
  return (
    <Page>
      <PageTitle intro="See what public data says about people like you, and which issues it connects to. This page is optional. Every question is optional too." sticker={<Sticker symbol="home" text="CLOSE TO HOME" />}>How could this affect me?</PageTitle>
      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="space-y-5 p-5 sm:p-6">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label htmlFor={f.key} className="text-lg font-semibold">{f.label} <span className="font-normal">(optional)</span></label>
              <select id={f.key} value={profile[f.key]} onChange={(e) => change({ ...profile, [f.key]: e.target.value })} className="mt-2 min-h-14 w-full border border-line rounded-box bg-panel px-3 text-lg">
                <option value="">Skip this</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <div className="border-t border-line pt-4">
            <Toggle checked={save} onChange={(next) => { setSave(next); setImpact(filled ? profile : null, next) }}>Save these details {where}</Toggle>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button tone="red" disabled={!filled} onClick={() => { setSave(false); setImpact(null, false) }}>Delete my details</Button>
            <LinkButton to="ballot" tone="white">{filled ? 'See my ballot' : 'Skip to my ballot'}</LinkButton>
          </div>
        </Card>
        <Notice title="Your privacy">
          <ul className="mt-2 list-[square] space-y-3 pl-5 text-lg">
            <li><b>We save this only if you turn saving on.</b> If you don’t, it is gone when you close or reload the page.</li>
            <li><b>We never share it or sell it.</b> Not to campaigns, parties, or advertisers.</li>
            <li><b>You can delete it at any time</b> with the button on this page.</li>
            <li>We use it only to pick which group facts to show you. It does not change your quiz results, and the Ask panel does not see it.</li>
          </ul>
        </Notice>
      </div>
      <section aria-live="polite">
        <h2 className="display text-5xl">What the data shows</h2>
        {!filled ? <p className="mt-3 text-lg text-dim">Choose at least one detail to see data.</p> : (
          <>
            <p className="mt-3 max-w-2xl text-lg text-dim">These are averages for groups. They can’t tell you exactly what will happen to you. They never say how you should vote.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {impactRows(group_facts, profile).flatMap(({ group, name, value, facts }) => facts.length
                ? facts.map((f) => <Card key={group + f.title} className="flex flex-col items-start p-6"><p className="font-mono text-sm text-dim">{name}: {value}</p><h3 className="mt-2 text-3xl">{f.title}</h3><p className="mt-3 text-lg">{f.text}</p><p className="mt-2 mb-3 text-dim">Connects to {f.relates_to}.</p><div className="mt-auto"><SourceLink url={f.source_url} /></div></Card>)
                : [<Card key={group} className="p-6"><p className="font-mono text-sm text-dim">{name}: {value}</p><p className="mt-3 text-lg">We found no {place.city || 'local'} or national data for this group in our sources. We leave it blank instead of guessing.</p></Card>])}
            </div>
          </>
        )}
        {measures.length > 0 && <>
          <h3 className="mt-10 text-3xl">Who your ballot questions could reach</h3>
          <p className="mt-2 max-w-3xl text-lg text-dim">We found no official study of how these would affect people by income, gender, or race. These are the groups that reports or the wording point to.</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">{measures.map((m) => <Card as="li" key={m.id} className="p-6"><h4 className="text-2xl">Question {m.letter}: {m.title}</h4><ul className="mt-3 list-[square] space-y-2 pl-5 text-lg">{m.groups.map((g) => <li key={g.name}><b className="font-semibold">{g.name}.</b> {g.text}</li>)}</ul><p className="mt-3"><TextLink to={m.id}>Sources and the full breakdown</TextLink></p></Card>)}</ul>
        </>}
      </section>
    </Page>
  )
}
