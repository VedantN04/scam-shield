import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MessageSquareText, Phone, QrCode, Upload } from 'lucide-react'
import { analyzeSync, detectType } from '../../checker/index.js'
import { useBlocked, useLang, useReports } from '../../hooks/useStore.js'
import { addAttempt } from '../../store.js'
import { levelFromResult, useThreatLevel } from '../../layout/theme.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader } from '../../layout/ui.jsx'
import Result from './Result.jsx'
import { CHECK_TABS, TAB_TYPE } from './links.js'
import { readQrFromFile } from './qrImage.js'
import { SAMPLES } from './samples.js'
import { s } from './strings.js'

const TAB_ICON = { message: MessageSquareText, qr: QrCode, phone: Phone }
// Each tab is presented as its own feature: navbar label + one-line description (src/layout/i18n.js).
const TAB_KEY = { message: 'checkMessage', qr: 'checkQr', phone: 'checkPhone' }
const digits10 = (n) => String(n ?? '').replace(/\D/g, '').slice(-10)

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

const chip =
  'rounded-full bg-navy-50 px-3 py-1 font-medium text-navy-700 ring-1 ring-navy-100 transition hover:bg-navy-100 hover:text-fg'

export default function Check() {
  const [lang] = useLang()
  const reports = useReports()
  const blocked = useBlocked()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  // URL is the source of truth for the tab: /check?tab=message|qr|phone (&q=... runs a check)
  const tabParam = params.get('tab')
  const q = params.get('q') || ''
  const tab = CHECK_TABS.includes(tabParam) ? tabParam : q && detectType(q) === 'phone' ? 'phone' : 'message'

  const [draft, setDraft] = useState(q)
  const [submitted, setSubmitted] = useState(q ? { value: q, tab } : null)
  const [qrMsg, setQrMsg] = useState(null) // { kind: 'ok' | 'error', key }
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef(null)
  const resultRef = useRef(null)

  // Following a new deep link while already on /check (navbar dropdown, Home cards) resets the page.
  const linkKey = `${tabParam}|${q}`
  const [seenKey, setSeenKey] = useState(linkKey)
  if (seenKey !== linkKey) {
    setSeenKey(linkKey)
    setDraft(q)
    setSubmitted(q ? { value: q, tab } : null)
    setQrMsg(null)
  }

  const detected = tab === 'phone' ? 'phone' : draft.trim() ? detectType(draft) : null

  // Re-runs when language, reports or the block list change, so labels/flags stay live.
  const result = useMemo(() => {
    if (!submitted) return null
    return analyzeSync(submitted.value, { type: TAB_TYPE[submitted.tab], lang, reports, blocked })
  }, [submitted, lang, reports, blocked])

  // TrustLens look: the page background takes on the result's threat level.
  useThreatLevel(levelFromResult(result))

  useEffect(() => {
    if (submitted && resultRef.current && window.innerWidth < 1024) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [submitted])

  const selectTab = (next) => setParams({ tab: next }, { replace: true })

  const run = (value = draft, forTab = tab) => {
    if (!value.trim()) return
    setSubmitted({ value, tab: forTab })
    addAttempt({ type: 'check', tab: forTab }) // counted on Home ("checks run")
  }

  const runSample = (value) => {
    setDraft(value)
    setQrMsg(null)
    run(value)
  }

  const onClear = () => {
    setDraft('')
    setSubmitted(null)
    setQrMsg(null)
  }

  const scanImage = async (fileOrBlob) => {
    try {
      const text = await readQrFromFile(fileOrBlob)
      if (!text) return setQrMsg({ kind: 'error', key: 'qrNone' })
      setDraft(text)
      setQrMsg({ kind: 'ok', key: 'qrRead' })
      run(text, 'qr')
    } catch {
      setQrMsg({ kind: 'error', key: 'qrError' })
    }
  }

  const onQrFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-uploading the same file
    if (file) scanImage(file)
  }

  const scanSampleQr = async (src) => {
    try {
      scanImage(await (await fetch(src)).blob())
    } catch {
      setQrMsg({ kind: 'error', key: 'qrError' })
    }
  }

  const isBlocked =
    result?.type === 'phone' &&
    blocked.some((b) => digits10(typeof b === 'object' ? b.number ?? b.phone : b) === digits10(result.parsed?.normalized))

  const submitRow = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-sm text-navy-500">
        {detected && tab !== 'phone' ? `${s('detected', lang)}: ${s(`type_${detected}`, lang)}` : ''}
      </span>
      <div className="flex flex-wrap gap-2">
        {(draft || submitted) && (
          <button type="button" onClick={onClear} className="rounded-full px-4 py-2 font-semibold text-navy-500 transition hover:text-fg">
            {s('clear', lang)}
          </button>
        )}
        <button
          type="submit"
          disabled={!draft.trim()}
          className="rounded-full bg-navy-900 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {s('checkBtn', lang)}
        </button>
      </div>
    </div>
  )

  const HeaderIcon = TAB_ICON[tab]

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-3">
            <HeaderIcon className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
            {t(TAB_KEY[tab], lang)}
          </span>
        }
        subtitle={t(`${TAB_KEY[tab]}Desc`, lang)}
      />

      <Card className="space-y-4 p-0!">
        {/* Tabs */}
        <div className="flex border-b border-border" role="tablist" aria-label={t('check', lang)}>
          {CHECK_TABS.map((tb) => {
            const Icon = TAB_ICON[tb]
            const active = tab === tb
            return (
              <button
                key={tb}
                type="button"
                role="tab"
                id={`tab-${tb}`}
                aria-selected={active}
                aria-controls="check-panel"
                onClick={() => selectTab(tb)}
                className={`relative flex flex-1 items-center justify-center gap-2 px-3 py-3.5 text-sm font-semibold transition sm:text-[15px] ${
                  active ? 'text-accent' : 'text-muted hover:text-fg'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{t(TAB_KEY[tb], lang)}</span>
                {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-scan" aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        <form
          id="check-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          onSubmit={(e) => {
            e.preventDefault()
            run()
          }}
          className="space-y-3 px-5 pb-5"
        >
          <p className="text-sm text-muted">{s(`hint_${tab}`, lang)}</p>

          {tab === 'message' && (
            <textarea
              aria-label={s('placeholder', lang)}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  run()
                }
              }}
              rows={4}
              placeholder={s('placeholder', lang)}
              className="w-full resize-y rounded-xl border-0 bg-navy-50 p-4 text-[15px] text-fg ring-1 ring-border placeholder:text-faint focus:ring-2 focus:ring-accent focus:outline-none"
            />
          )}

          {tab === 'qr' && (
            <>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onQrFile} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  const f = e.dataTransfer.files?.[0]
                  if (f) scanImage(f)
                }}
                className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
                  dragging ? 'border-accent bg-accent/10' : 'border-border-strong hover:border-accent/60 hover:bg-white/[0.02]'
                }`}
              >
                <Upload className="h-7 w-7 text-accent" />
                <span className="font-semibold text-fg">{s('qrDrop', lang)}</span>
                <span className="text-xs text-faint">{s('qrDropSub', lang)}</span>
              </button>
              <input
                aria-label={s('qrPaste', lang)}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value)
                  setQrMsg(null)
                }}
                placeholder={s('qrPaste', lang)}
                className="w-full rounded-xl border-0 bg-navy-50 px-4 py-3 font-mono text-sm text-fg ring-1 ring-border placeholder:font-sans placeholder:text-faint focus:ring-2 focus:ring-accent focus:outline-none"
              />
            </>
          )}

          {tab === 'phone' && (
            <input
              aria-label={s('phonePlaceholder', lang)}
              type="tel"
              inputMode="tel"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={s('phonePlaceholder', lang)}
              className="w-full rounded-xl border-0 bg-navy-50 px-4 py-3.5 text-lg tracking-wide text-fg ring-1 ring-border placeholder:text-base placeholder:tracking-normal placeholder:text-faint focus:ring-2 focus:ring-accent focus:outline-none"
            />
          )}

          {qrMsg && (
            <p className={`text-sm ${qrMsg.kind === 'error' ? 'text-danger' : 'text-muted'}`} role="status">
              {s(qrMsg.key, lang)}
            </p>
          )}

          {submitRow}

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm">
            {tab === 'qr' ? (
              <>
                <span className="text-navy-500">{s('sampleQrs', lang)}</span>
                {SAMPLES.qrImages.map((qr) => (
                  <button key={qr.id} type="button" onClick={() => scanSampleQr(qr.src)} className={`${chip} inline-flex items-center gap-2 py-1 pl-1`}>
                    <img src={qr.src} alt="" className="h-7 w-7 rounded bg-white p-0.5" />
                    {s(qr.labelKey, lang)}
                  </button>
                ))}
              </>
            ) : (
              <>
                <span className="text-navy-500">{s('tryExample', lang)}</span>
                {SAMPLES[tab].map((ex) => (
                  <button key={ex.id} type="button" onClick={() => runSample(ex.value)} className={chip}>
                    {ex.label}
                  </button>
                ))}
              </>
            )}
          </div>
        </form>
      </Card>

      {result && (
        <div ref={resultRef} className="scroll-mt-20">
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
