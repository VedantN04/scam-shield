// Quiz attempts live in the shared `attempts` store next to other attempt kinds,
// so Learn tags its own with type: 'quiz' and only reads those back.
export const QUIZ = 'quiz'

export const quizAttempts = (attempts) => attempts.filter((a) => a.type === QUIZ)

export const percent = (a) => (a.total ? Math.round((a.score / a.total) * 100) : 0)

/** Best percentage per module id, e.g. { kyc: 75 } — a module counts as completed once it has any attempt. */
export function bestByModule(attempts) {
  const best = {}
  for (const a of quizAttempts(attempts)) best[a.moduleId] = Math.max(best[a.moduleId] ?? 0, percent(a))
  return best
}

export function averagePercent(attempts) {
  const quiz = quizAttempts(attempts)
  return quiz.length ? Math.round(quiz.reduce((sum, a) => sum + percent(a), 0) / quiz.length) : 0
}
