import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import modules from '../../data/modules.js'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { addAttempt } from '../../store.js'
import { Card } from '../../layout/ui.jsx'
import { moduleTitle } from './moduleTitle.js'
import { QUIZ } from './quizStats.js'

const btn = 'rounded-lg bg-navy-700 px-5 py-2.5 font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40'

export default function LearnModule() {
  const { moduleId } = useParams()
  const [lang] = useLang()
  const mod = modules.find((m) => m.id === moduleId)

  if (!mod) {
    return (
      <Card className="text-center">
        <p className="text-navy-600">Lesson not found.</p>
        <Link to="/learn" className="mt-3 inline-block font-semibold text-navy-700 underline">← {t('learn', lang)}</Link>
      </Card>
    )
  }
  return (
    <>
      <Link to="/learn" className="mb-4 inline-block text-sm font-medium text-navy-500 hover:text-navy-800">← {t('learn', lang)}</Link>
      {/* key resets lesson/quiz state when moving between modules */}
      <ModuleBody key={mod.id} mod={mod} title={moduleTitle(mod, lang)} />
    </>
  )
}

function ModuleBody({ mod, title }) {
  const [stage, setStage] = useState('lesson') // lesson | quiz | result
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(0) // bumps on retake so Quiz remounts fresh

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-navy-500">
        {stage === 'lesson' ? 'Learning module' : 'Test your knowledge'}
      </p>
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>

      {stage === 'lesson' && <Lesson mod={mod} onStart={() => setStage('quiz')} />}
      {stage === 'quiz' && (
        <Quiz
          key={round}
          mod={mod}
          onFinish={(finalScore) => {
            setScore(finalScore)
            addAttempt({ type: QUIZ, moduleId: mod.id, score: finalScore, total: mod.questions.length })
            setStage('result')
          }}
        />
      )}
      {stage === 'result' && (
        <Result
          score={score}
          total={mod.questions.length}
          onRetry={() => {
            setRound((r) => r + 1)
            setStage('quiz')
          }}
        />
      )}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="mt-5 first:mt-0">
      <h2 className="mb-2 font-semibold text-navy-800">{title}</h2>
      {children}
    </section>
  )
}

function Lesson({ mod, onStart }) {
  return (
    <Card>
      <Section title="How this scam works">
        <p className="leading-relaxed text-navy-700">{mod.howItWorks}</p>
      </Section>
      {mod.exampleMessage && (
        <Section title="Example message">
          <blockquote className="rounded-lg border-l-4 border-risk-high bg-red-50 px-4 py-3 font-mono text-sm text-navy-800">{mod.exampleMessage}</blockquote>
        </Section>
      )}
      <Section title="Red flags">
        <ul className="list-disc space-y-1 pl-5 text-navy-700">
          {mod.redFlags.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </Section>
      <Section title="How to stay safe">
        <ul className="list-disc space-y-1 pl-5 text-navy-700">
          {mod.whatToDo.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </Section>
      <button type="button" className={`${btn} mt-6 w-full`} onClick={onStart}>Start quiz →</button>
    </Card>
  )
}

function Quiz({ mod, onFinish }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const q = mod.questions[index]
  const answered = picked !== null
  const isLast = index === mod.questions.length - 1

  function pick(i) {
    if (answered) return
    setPicked(i)
    if (i === q.answerIndex) setScore((s) => s + 1)
  }

  function next() {
    if (isLast) return onFinish(score)
    setIndex(index + 1)
    setPicked(null)
  }

  function optionClass(i) {
    const base = 'w-full rounded-lg border px-4 py-3 text-left transition'
    if (!answered) return `${base} border-navy-200 bg-white hover:border-navy-500 hover:bg-navy-50`
    if (i === q.answerIndex) return `${base} border-green-400 bg-green-50 text-navy-900`
    if (i === picked) return `${base} border-red-400 bg-red-50 text-navy-900`
    return `${base} border-navy-100 bg-white text-navy-500`
  }

  return (
    <Card>
      <p className="text-sm font-medium text-navy-500">Question {index + 1} / {mod.questions.length}</p>
      <h2 className="mt-1 text-lg font-semibold text-navy-900">{q.question}</h2>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, i) => (
          <button key={opt} type="button" className={optionClass(i)} onClick={() => pick(i)} disabled={answered}>
            {opt}
          </button>
        ))}
      </div>
      {answered && (
        <p className={`mt-4 font-medium ${picked === q.answerIndex ? 'text-risk-low' : 'text-risk-high'}`} role="status">
          {picked === q.answerIndex ? '✓ Correct! ' : '✗ Incorrect. '}
          <span className="font-normal text-navy-700">{q.explanation}</span>
        </p>
      )}
      <button type="button" className={`${btn} mt-5 w-full`} onClick={next} disabled={!answered}>
        {isLast ? 'See result' : 'Next question'}
      </button>
    </Card>
  )
}

function Result({ score, total, onRetry }) {
  const pct = Math.round((score / total) * 100)
  return (
    <Card className="text-center">
      <h2 className="text-xl font-bold text-navy-900">Quiz completed!</h2>
      <p className="my-4 text-3xl font-bold text-navy-700">{score}/{total} ({pct}%)</p>
      <p className="text-navy-600">
        {pct >= 75 ? 'Excellent! You understand these scam warning signs.' : 'Good attempt! Review the explanations and try again.'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className="rounded-lg px-5 py-2.5 font-semibold text-navy-700 ring-1 ring-navy-200 hover:bg-navy-50" onClick={onRetry}>Retake quiz</button>
        <Link to="/learn" className={btn}>Back to Learn</Link>
      </div>
    </Card>
  )
}
