/** App types. Field names match the Supabase tables in supabase/migrations. */
export type Level = 'local' | 'state' | 'national'

export interface Source {
  /** The link is the key: every claim points at one of these. */
  url: string
  title: string
  publisher: string
  kind: 'Election office' | 'Government record' | 'Candidate site' | 'News report' | 'Voter guide' | 'Research'
  checked_on: string
}

export interface PollingPlace { name: string; address: string; hours: string; kind: string; note: string }

export interface Election {
  id: string
  name: string
  level: Level
  election_day: string
  registration_deadline: string
  early_voting_start: string
  early_voting_end: string
  mail_request_deadline: string
  mail_return_deadline: string
  /** When a second round would happen if no one wins outright. */
  runoff_day: string | null
  note: string
  /** The fine print for each deadline, such as polling hours or late registration. */
  date_notes: Partial<Record<ElectionDate, string>>
  /** What is on the real ballot but not in the app yet. */
  ballot_note: string
  lookup_url: string
  source_urls: string[]
  ballot_source_url: string
  polling_places: PollingPlace[]
}

/** An election we know the date of but have no ballot for. */
export interface UpcomingElection { name: string; election_day: string; note: string; source_url: string; also?: string[] }

export interface Office {
  id: string
  election_id: string | null
  level: Level
  name: string
  area: string
  term: string
  ballot_order: number
  what_it_does: string
  daily_life: { topic: string; text: string }[]
  next_vote: string | null
  /** Each ward elects its own. The person picks a ward to see the names. */
  by_ward: boolean
  source_url: string
}

export interface Funding {
  /** Money the campaign had left to spend. */
  cash: number
  as_of: string
  source_url: string
  also?: string[]
}

export interface Candidate {
  id: string
  office_id: string
  /** Set only for races where each ward votes on its own. */
  ward: string | null
  name: string
  party: string
  incumbent: boolean
  ballot_order: number
  occupation: string
  background: string
  experience: { years: string; role: string }[]
  /** Things the person did or proposed, as reported. */
  record: { text: string; source_url: string; also?: string[] }[]
  website: string | null
  /** Anything unsettled about being on the ballot, or ''. */
  status: string
  funding: Funding | null
  source_url: string
  /** Other publishers that report the same thing. */
  also: string[]
}

export interface Issue { id: string; name: string; statement: string; plain: string; sort_order: number }

export interface CandidatePosition {
  candidate_id: string
  issue_id: string
  /** 1 = strongly disagrees with the issue statement, 10 = strongly agrees. */
  spectrum_value: number
  summary: string
  source_url: string
  /** Other publishers that report the same thing. Empty only for a campaign's own written answer. */
  also: string[]
}

export interface KeyVote {
  id: string
  /** The quiz issue this vote is about, so the app can show it next to the stated position. */
  issue_id: string | null
  candidate_id: string
  voted_on: string
  title: string
  what: string
  vote: 'Yes' | 'No' | 'Absent'
  outcome: string
  source_url: string
}

/** A score an interest group gave an officeholder. Groups have a point of view, so the app always says what they want. */
export interface GroupRating {
  id: string
  candidate_id: string
  group_name: string
  group_wants: string
  score: number
  year: number
  source_url: string
}

export type VoteMethod = 'mail' | 'early' | 'election-day'
export type ElectionDate = 'registration_deadline' | 'early_voting_start' | 'early_voting_end' | 'mail_request_deadline' | 'mail_return_deadline' | 'election_day'

export interface GuideStep {
  id: string
  /** Empty means the step is for everyone. */
  methods: VoteMethod[]
  first_time_only: boolean
  sort_order: number
  title: string
  text: string
  due: ElectionDate | null
  source_url: string
}

export interface GlossaryTerm { term: string; aliases: string[]; meaning: string; source_url: string }

/** Turns a measure into one person's yearly amount. Nothing typed here is saved. */
export type Calculator =
  | { kind: 'rate'; question: string; min: number; max: number; step: number; start: number; rate: number; result: string; note: string; source_url: string }
  | { kind: 'wage'; question: string; min: number; max: number; step: number; start: number; target: number; hours_question: string; result: string; note: string; source_url: string }

export type GroupKind = 'income' | 'gender' | 'race'
/** Published data about one group of people. */
export interface GroupFact { group: GroupKind; value: string; title: string; relates_to: string; text: string; source_url: string }

/** What a named person or group says about a measure, in plain words. */
export interface Voice { side: 'for' | 'against'; who: string; role: string; says: string; source_url: string }
/** How a measure could reach one group of people. `kind` says if it was reported or if it is our reading of the wording. */
export interface GroupEffect { name: string; text: string; kind: 'reported' | 'reading'; source_url: string }

export interface BallotMeasure {
  id: string
  election_id: string
  letter: string
  title: string
  level: Level
  area: string
  ballot_order: number
  passes_with: string
  /** The wording printed on the real ballot. */
  official_text: string
  summary: string
  yes_effect: string
  no_effect: string
  pros: string[]
  cons: string[]
  who: string
  who_source: string | null
  /** The two-letter state code for a statewide question, or null for a city one. */
  state: string | null
  vote_day: string
  /** What happens next, step by step. */
  if_passes: string[]
  if_fails: string[]
  voices: Voice[]
  groups: GroupEffect[]
  /** Anything unsettled about the question, or ''. */
  status: string
  calculator: Calculator | null
  sources: string[]
}

export interface Jurisdiction { city: string; county: string; state: string; zip: string; /** How many wards the city council has, or 0. */ wards: number }

export interface StateRules { code: string; name: string; office_url: string; rules: { title: string; text: string; source_url: string; also: string[] }[] }

/** A formal finding: a censure, reprimand, reproval, or admonishment. */
export interface Finding { date: string; kind: string; by: string; text: string; url: string }

/** A member of Congress. Votes and rates are there only when the official record and Voteview agree. */
export interface Official {
  id: string
  name: string
  party: string
  office: string
  area: string
  since: number
  /** Anything about to change, or ''. */
  note: string
  bioguide: string | null
  fec: string | null
  govtrack: number | null
  site: string | null
  phone: string | null
  /** How many votes were counted, and the share missed. */
  counted: number | null
  missed: number | null
  /** Of the votes where most of one party opposed most of the other, the share cast with their own party. */
  along: number | null
  splits: number | null
  chamber: 'house' | 'senate'
  /** One letter for each key vote: Y, N, P for present, - for missed. */
  votes: string
  findings: Finding[]
}

export interface Runner { name: string; party: string | null; job: string }
/** A race with people running in it, where the full ballot is not set yet. */
export interface Race {
  id: string
  name: string
  area: string
  level: Level
  stages: { name: string; day: string }[]
  people: Runner[]
  note: string
  source_urls: string[]
}
/** What we know about one ZIP code anywhere in the country. */
export interface LocalInfo {
  zip: string
  city: string
  county: string
  /** The county code the map uses, or ''. */
  fips: string
  /** Middle of the ZIP code: latitude, longitude. Null for ZIP codes that are only mailboxes. */
  point: [number, number] | null
  districts: string[]
  governor: { name: string; party: string; note: string; source_urls: string[] } | null
  officials: Official[]
  /** Members of Congress who are running for something else here, so their votes can be read too. */
  running: { official: Official; race: string }[]
  races: Race[]
}

/** Everything the app needs for one location, loaded in one call. */
export interface BallotData {
  place: Jurisdiction
  ward: string | null
  rules: StateRules
  /** Other states this ZIP code reaches into. */
  also_in: string[]
  /** null when we have the state's rules but not the full ballot. */
  election: Election | null
  upcoming: UpcomingElection[]
  offices: Office[]
  candidates: Candidate[]
  positions: CandidatePosition[]
  key_votes: KeyVote[]
  ratings: GroupRating[]
  guide: GuideStep[]
  glossary: GlossaryTerm[]
  measures: BallotMeasure[]
  issues: Issue[]
  group_facts: GroupFact[]
  sources: Source[]
  local: LocalInfo | null
}

export interface ImpactProfile { income: string; gender: string; race: string }

export interface VotePlan { method: VoteMethod | null; first_time: boolean; done: string[] }

/** What a person can save. Nothing here is shared with candidates, parties, or the assistant. */
export interface UserData {
  zip: string | null
  ward: string | null
  quiz: Record<string, number>
  /** How much an issue counts in the score: 0.5, 1, or 2. Missing means 1. */
  weights: Record<string, number>
  plan: VotePlan
  /** ballot item id -> candidate id, 'yes', 'no', or 'undecided' */
  ballot: Record<string, string>
  /** Present only after the person opts in. */
  impact: ImpactProfile | null
}
/** A place whose whole ballot is in the app. */
export type FullBallot = BallotData & { election: Election }

export const EMPTY_USER: UserData = { zip: null, ward: null, quiz: {}, weights: {}, plan: { method: null, first_time: false, done: [] }, ballot: {}, impact: null }
