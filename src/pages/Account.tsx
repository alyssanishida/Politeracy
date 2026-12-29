import { useEffect, useState, type FormEvent } from 'react'
import { Page } from '../components/Shell'
import { Sticker } from '../components/Sticker'
import { Button, Card, Notice, PageTitle } from '../components/ui'
import { repository } from '../data'
import { useAppData } from '../data/AppData'
import { EMPTY_USER } from '../data/types'

export function Account() {
  const { user, impact, update, setImpact, erase } = useAppData()
  const [message, setMessage] = useState('')
  const rows: { name: string; status: string; empty: boolean; clear: () => void }[] = [
    { name: 'Location', status: user.zip ? `ZIP code ${user.zip}${user.ward ? `, Ward ${user.ward}` : ''}. We never save your street address.` : 'Nothing saved.', empty: !user.zip, clear: () => update({ zip: null, ward: null }) },
    { name: 'Quiz answers', status: `${Object.keys(user.quiz).length} saved.`, empty: !Object.keys(user.quiz).length, clear: () => update({ quiz: {}, weights: {} }) },
    { name: 'Ballot marks', status: `${Object.keys(user.ballot).length} saved.`, empty: !Object.keys(user.ballot).length, clear: () => update({ ballot: {} }) },
    { name: 'Voting plan', status: user.plan.method || user.plan.first_time || user.plan.done.length ? 'Saved.' : 'Nothing saved.', empty: !(user.plan.method || user.plan.first_time || user.plan.done.length), clear: () => update({ plan: EMPTY_USER.plan }) },
    { name: 'Income, gender, and race', status: user.impact ? 'Saved, because you turned saving on.' : impact ? 'In use now, but not saved.' : 'Nothing saved.', empty: !impact, clear: () => setImpact(null, false) },
  ]
  return (
    <Page>
      <PageTitle intro="See what is saved, and delete any of it at any time." sticker={<Sticker symbol="lock" text="YOURS TO KEEP OR DELETE" />}>Your data</PageTitle>
      {repository.auth ? <SignIn auth={repository.auth} /> : <Notice title="Saved in this browser only">There are no accounts. Nothing you enter leaves this device, except questions you type in the Ask panel, which go to the AI that answers them.</Notice>}
      <ul className="border border-line rounded-box bg-panel shadow-lift">
        {rows.map((r) => (
          <li key={r.name} className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 last:border-b-0">
            <div><h2 className="text-xl">{r.name}</h2><p>{r.status}</p></div>
            <Button tone="white" disabled={r.empty} onClick={() => { r.clear(); setMessage(`${r.name} deleted.`) }}>Delete<span className="sr-only"> {r.name}</span></Button>
          </li>
        ))}
      </ul>
      <Button tone="red" onClick={() => erase().then(() => setMessage('Everything is deleted.'), () => setMessage('We could not delete your data. Check your connection and try again.'))}>Delete everything</Button>
      <p role="status" className="font-medium">{message}</p>
    </Page>
  )
}

function SignIn({ auth }: { auth: NonNullable<typeof repository.auth> }) {
  const [signedInAs, setSignedInAs] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => {
    const refresh = () => { auth.email().then(setSignedInAs) }
    refresh()
    return auth.onChange(refresh)
  }, [auth])
  async function submit(e: FormEvent) {
    e.preventDefault()
    try { await auth.sendLink(email); setNote('Check your email for a sign-in link.') } catch { setNote('We could not send the link. Check the address and try again.') }
  }
  if (signedInAs) return <Card className="flex flex-wrap items-center justify-between gap-4 p-5"><p className="text-lg">Signed in as <b>{signedInAs}</b></p><Button tone="white" onClick={() => auth.signOut()}>Sign out</Button></Card>
  return (
    <Card className="p-5">
      <form onSubmit={submit}>
        <label htmlFor="email" className="text-xl font-semibold">Sign in to use your notes on any device</label>
        <p className="mt-1">You don’t need an account to use PoLiteracy. If you sign in, your quiz answers and ballot marks move to your account.</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-14 w-full border border-line rounded-box bg-panel px-4 text-lg" />
          <Button type="submit" className="shrink-0">Email me a link</Button>
        </div>
        <p role="status" className="mt-2 font-medium">{note}</p>
      </form>
    </Card>
  )
}
