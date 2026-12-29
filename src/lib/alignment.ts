import type { CandidatePosition } from '../data/types'

export const MIN_SHARED_ISSUES = 3

export interface IssueMatch { issue_id: string; you: number; candidate: number; match: number }
export interface Alignment { percent: number | null; issues: IssueMatch[]; missing: string[] }

/** 100 when both numbers are the same, 0 when they are at opposite ends (9 steps apart). */
export function issueMatch(you: number, candidate: number) {
  return 100 - (Math.abs(you - candidate) / 9) * 100
}

/**
 * Alignment % = the average of the per-issue matches. An issue marked "more" counts twice and "less" counts half.
 * Skipped questions and issues with no public position are left out.
 */
export function alignment(answers: Record<string, number>, positions: CandidatePosition[], weights: Record<string, number> = {}): Alignment {
  const issues: IssueMatch[] = []
  const missing: string[] = []
  for (const [issue_id, you] of Object.entries(answers)) {
    const position = positions.find((p) => p.issue_id === issue_id)
    if (!position) missing.push(issue_id)
    else issues.push({ issue_id, you, candidate: position.spectrum_value, match: issueMatch(you, position.spectrum_value) })
  }
  const weight = (i: IssueMatch) => weights[i.issue_id] ?? 1
  const total = issues.reduce((sum, i) => sum + weight(i), 0)
  const percent = issues.length < MIN_SHARED_ISSUES ? null : Math.round(issues.reduce((sum, i) => sum + i.match * weight(i), 0) / total)
  return { percent, issues, missing }
}
