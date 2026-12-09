import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { analyzeSync, detectType } from '../../checker/index.js'
import { useBlocked, useLang, useReports } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import Result from './Result.jsx'
import { readQrFromFile } from './qrImage.js'
import { SAMPLES } from './samples.js'
import { s } from './strings.js'

const TYPES = ['auto', 'text', 'url', 'upi', 'phone']
const digits10 = (n) => String(n ?? '').replace(/\D/g, '').slice(-10)

function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" strokeLinecap="round" />
    </svg>
  )
}

// Engine scam types use underscores (job_task); the app's shared ids (src/lib/reports.js) use hyphens (job-task).
const toSharedType = (type) => (type ? String(type).replace(/_/g, '-') : '')

/** Router state for /report and /alerts: the shared Report fields, flat (both pages read location.state.<field>). */
function toPrefill(result) {
  const p = result.parsed || {}
  return {
    messageText: result.type === 'text' ? result.input : result.type === 'upi' ? p.tn || '' : '',
    url: result.type === 'url' ? result.input.trim() : p.links?.[0]?.url || '',
    upiId: result.type === 'upi' ? p.pa : '',
    phone: result.type === 'phone' ? p.normalized : '',
    scamType: toSharedType(result.scamType),
  }
}

export default function Check() {
  const [lang] = useLang()
  const reports = useReports()
  const blocked = useBlocked()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initial = params.get('q') || '' // /check?q=... deep link (demo links, "check this" from other pages)

  const [draft, setDraft] = useState(initial)
  const [typeChoice, setTypeChoice] = useState('auto')
  const [submitted, setSubmitted] = useState(initial || null) // the exact string that was checked
  const [qrMsg, setQrMsg] = useState(null) // { kind: 'ok' | 'error', key }
  const fileRef = useRef(null)
  const resultRef = useRef(null)

  const detected = draft.trim() ? detectType(draft) : null

  // Re-runs when language, reports or the block list change, so labels/flags stay live.
  const result = useMemo(() => {
    if (!submitted) return null
    return analyzeSync(submitted, {
      type: typeChoice === 'auto' ? undefined : typeChoice,
      lang,
      reports,
      blocked,
    })
  }, [submitted, typeChoice, lang, reports, blocked])

  useEffect(() => {
    if (submitted && resultRef.current && window.innerWidth < 1024) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [submitted])

  const run = (value) => {
    const v = value ?? draft
    if (!v.trim()) return
    setSubmitted(v)
  }

  const onSample = (value) => {
    setDraft(value)
    setTypeChoice('auto')
    setQrMsg(null)
    run(value)
  }

  const onClear = () => {
    setDraft('')
    setSubmitted(null)
    setQrMsg(null)
    setTypeChoice('auto')
  }

  const onQrFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-uploading the same file
    if (!file) return
    try {
      const text = await readQrFromFile(file)
      if (!text) {
        setQrMsg({ kind: 'error', key: 'qrNone' })
        return
      }
      setDraft(text)
      setTypeChoice('auto')
      setQrMsg({ kind: 'ok', key: 'qrRead' })
      run(text)
    } catch {
      setQrMsg({ kind: 'error', key: 'qrError' })
    }
  }

  const isBlocked =
    result?.type === 'phone' &&
    blocked.some((b) => digits10(typeof b === 'object' ? b.number ?? b.phone : b) === digits10(result.parsed?.normalized))

  return (
    <div className="space-y-6">
      <PageHeader title={t('check', lang)} subtitle={s('subtitle', lang)} />

      <Card className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run()
          }}
          className="space-y-3"
        >
          <label htmlFor="check-input" className="sr-only">
            {s('placeholder', lang)}
          </label>
          <textarea
            id="check-input"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setQrMsg(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                run()
              }
            }}
            rows={4}
            placeholder={s('placeholder', lang)}
            className="w-full resize-y rounded-xl border-0 bg-navy-50 p-4 text-[15px] text-navy-900 ring-1 ring-navy-100 placeholder:text-navy-300 focus:bg-white focus:ring-2 focus:ring-navy-500 focus:outline-none"
          />

          {qrMsg && (
            <p className={`text-sm ${qrMsg.kind === 'error' ? 'text-risk-high' : 'text-navy-600'}`} role="status">
              {s(qrMsg.key, lang)}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Type: auto-detect with manual override */}
            <div className="inline-flex flex-wrap rounded-full bg-navy-50 p-1 text-sm ring-1 ring-navy-100" role="radiogroup" aria-label="Input type">
              {TYPES.map((tp) => {
                const selected = typeChoice === tp
                return (
                  <button
                    key={tp}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTypeChoice(tp)}
                    className={`rounded-full px-3 py-1 font-medium transition ${
                      selected ? 'bg-white text-navy-900 shadow-sm ring-1 ring-navy-100' : 'text-navy-500 hover:text-navy-800'
                    }`}
                  >
                    {tp === 'auto'
                      ? `${s('typeAuto', lang)}${selected && detected ? ` · ${s(`type_${detected}`, lang)}` : ''}`
                      : s(`type_${tp}`, lang)}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onQrFile} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-navy-800 ring-1 ring-navy-200 transition hover:bg-navy-50"
              >
                <QrIcon /> {s('uploadQr', lang)}
              </button>
              {(draft || submitted) && (
                <button type="button" onClick={onClear} className="rounded-full px-4 py-2 font-semibold text-navy-500 transition hover:text-navy-800">
                  {s('clear', lang)}
                </button>
              )}
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-full bg-navy-900 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-navy-200"
              >
                {s('checkBtn', lang)}
              </button>
            </div>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 border-t border-navy-100 pt-3 text-sm">
          <span className="text-navy-500">{s('tryExample', lang)}</span>
          {SAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => onSample(ex.value)}
              className="rounded-full bg-navy-50 px-3 py-1 font-medium text-navy-700 ring-1 ring-navy-100 transition hover:bg-navy-100"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </Card>

      {result && (
        <div ref={resultRef} className="scroll-mt-4">
          <Result
            result={result}
            lang={lang}
            isBlocked={isBlocked}
            onBlock={() => navigate('/alerts#block-number', { state: toPrefill(result) })}
            onReport={() => navigate('/report', { state: toPrefill(result) })}
          />
        </div>
      )}
    </div>
  )
}
