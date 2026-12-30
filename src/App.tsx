import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AskPanel } from './components/AskPanel'
import { AppShell } from './app/AppShell'
import { AppBallot, AppMap, More, Welcome } from './app/screens'
import { AddressForm } from './components/AddressForm'
import { Page, Shell } from './components/Shell'
import { LinkButton, Notice, PageTitle } from './components/ui'
import { useAppData } from './data/AppData'
import { AskContext } from './lib/ask'
import { APP } from './lib/format'
import { parseRoute, useHash, type Route } from './lib/router'
import { Account } from './pages/Account'
import { Ballot, Notes, OfficeTopics } from './pages/Ballot'
import { CandidateProfile, Candidates, Compare } from './pages/Candidates'
import { Dashboard } from './pages/Dashboard'
import { Design } from './pages/Design'
import { Guide, Words } from './pages/Guide'
import { Home } from './pages/Home'
import { Impact } from './pages/Impact'
import { Measures } from './pages/Measures'
import { OfficialProfile } from './pages/Official'
import { VotingMap } from './pages/VotingMap'
import { Quick } from './pages/Quick'
import { Quiz, Results } from './pages/Quiz'
import { NoBallot, StateRules } from './pages/StateRules'

function screen(route: Route): ReactNode {
  switch (route.page) {
    case 'dashboard': return <Dashboard />
    case 'ballot': return APP ? <AppBallot /> : <Ballot />
    case 'candidates': return <Candidates />
    case 'candidate': return <CandidateProfile id={route.id} />
    case 'compare': return <Compare key={route.id} id={route.id} />
    case 'official': return <OfficialProfile key={route.id} id={route.id} />
    case 'map': return APP ? <AppMap /> : <VotingMap />
    case 'offices': return <Page><PageTitle>What each office does</PageTitle><OfficeTopics /></Page>
    case 'notes': return <Page><PageTitle>My notes</PageTitle><Notes /></Page>
    case 'more': return <More />
    case 'measures': return <Measures />
    case 'measure': return <Measures key={route.id} id={route.id} />
    case 'guide': return <Guide />
    case 'words': return <Words />
    case 'quick': return <Quick />
    case 'quiz': return <Quiz />
    case 'results': return <Results />
    case 'impact': return <Impact />
    case 'account': return <Account />
    default: return <Page><PageTitle intro="That page does not exist.">Page not found</PageTitle><LinkButton to="home">Go to the start</LinkButton></Page>
  }
}

/** Pages that work with only a state's rules. */
const ANY_PLACE = ['home', 'design', 'account', 'words', 'ballot', 'map', 'measures', 'measure', 'candidates', 'official', 'quiz', 'results', 'impact', 'more', 'not-found']
const OPEN_PAGES = ['home', 'more', 'design', 'account', 'not-found']

export default function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const { ballot, ready, saveError } = useAppData()
  const [ask, setAsk] = useState({ open: false, seed: '' })
  const openAsk = useCallback((seed = '') => setAsk({ open: true, seed }), [])
  const lastHash = useRef(hash)
  useEffect(() => {
    if (lastHash.current === hash) return
    lastHash.current = hash
    setAsk({ open: false, seed: '' })
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [hash])

  // The app opens on the ballot once it knows where someone votes.
  useEffect(() => { if (APP && ready && ballot && !window.location.hash) window.location.replace('#ballot') }, [ready, ballot])
  const Frame = APP ? AppShell : Shell

  let body: ReactNode
  if (route.page === 'home') body = APP ? <Welcome /> : <Home />
  else if (route.page === 'design') body = <Design />
  else if (!ready) body = <Page><p role="status" className="text-2xl font-medium">Loading your ballot…</p></Page>
  else if (!ballot && !OPEN_PAGES.includes(route.page)) {
    body = <Page><PageTitle intro="Enter a ZIP code or address to see your dates, rules, and ballot.">Where do you vote?</PageTitle><AddressForm onFound={() => setTimeout(() => document.querySelector<HTMLElement>('main h1')?.focus())} /></Page>
  } else if (ballot && !ballot.election && !ANY_PLACE.includes(route.page)) body = route.page === 'dashboard' || route.page === 'guide' ? <StateRules /> : <NoBallot />
  else body = screen(route)

  return (
    <AskContext value={openAsk}>
    <Frame route={route} onAsk={() => openAsk()}>
      {saveError && <Notice tone="red" title="Not saved">{saveError}</Notice>}
      {body}
    </Frame>
    <AskPanel open={ask.open} seed={ask.seed} onClose={() => setAsk({ open: false, seed: '' })} />
    </AskContext>
  )
}
