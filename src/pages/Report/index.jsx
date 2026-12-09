import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle, Copy, Upload } from 'lucide-react'
import { addReport } from '../../store.js'
import { useLang } from '../../hooks/useStore.js'
import { t } from '../../layout/i18n.js'
import { Card, PageHeader, RiskBadge } from '../../layout/ui.jsx'
import { btnPrimary, btnSecondary, fieldClass, labelClass } from '../../layout/form.js'
import { LOCAL_REPORTER, SCAM_TYPES, getPriority } from '../../lib/reports.js'

const CATEGORIES = [
  'UPI fraud',
  'Banking scam',
  'Phishing link',
  'Fake job/task',
  'Digital arrest',
  'Fake customer care',
  'Other',
]

const makeTrackingId = () => `SS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className={labelClass}>
        {label}
        {required && <span className="text-risk-high"> *</span>}
      </span>
      {children}
    </label>
  )
}

/**
 * /report — can be opened from the checker with
 * navigate('/report', { state: { messageText, url, upiId, phone, scamType } })
 */
export default function Report() {
  const [lang] = useLang()
  const location = useLocation()
  const prefill = location.state || {}

  const [form, setForm] = useState({
    category: '',
    scamType: SCAM_TYPES.some((s) => s.id === prefill.scamType) ? prefill.scamType : '',
    description: '',
    amountLost: '',
    upiId: prefill.upiId || '',
    phone: prefill.phone || '',
    url: prefill.url || '',
    messageText: prefill.messageText || '',
  })
  const [screenshot, setScreenshot] = useState(null)
  const [preview, setPreview] = useState('')
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleScreenshot = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select an image.')
      return
    }
    setScreenshot(file)
    setPreview(URL.createObjectURL(file))
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!form.category || !form.scamType || !form.description.trim()) {
      setError('Please complete all required fields.')
      return
    }
    const trackingId = makeTrackingId()
    const amountLost = Number(form.amountLost) || 0
    const report = addReport({
      id: trackingId,
      trackingId,
      ...form,
      description: form.description.trim(),
      amountLost,
      priority: getPriority(amountLost, form.scamType),
      status: 'submitted',
      notes: [],
      screenshotName: screenshot?.name || null,
      reportedBy: LOCAL_REPORTER,
      fromChecker: Boolean(location.state),
    })
    setSuccess(report)
    window.scrollTo({ top: 0 })
  }

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(success.trackingId)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (success) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CheckCircle className="mx-auto h-14 w-14 text-risk-low" />
        <h1 className="mt-3 text-2xl font-bold">Report submitted</h1>
        <p className="mt-1 text-navy-500">Your complaint has been recorded.</p>

        <div className="my-6 rounded-2xl bg-navy-50 p-5">
          <p className="text-xs font-semibold tracking-widest text-navy-500">YOUR TRACKING ID</p>
          <p className="mt-1 text-2xl font-bold tracking-wider text-navy-800">{success.trackingId}</p>
          <button type="button" onClick={copyId} className={`${btnSecondary} mt-3 text-sm`}>
            <Copy className="h-4 w-4" /> {copied ? 'Copied' : 'Copy ID'}
          </button>
        </div>

        <p className="text-navy-600">
          Priority: <RiskBadge risk={success.priority}>{success.priority.toUpperCase()}</RiskBadge>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/my-reports" className={btnPrimary}>Track my report</Link>
          <button
            type="button"
            className={btnSecondary}
            onClick={() => {
              setSuccess(null)
              setForm({ category: '', scamType: '', description: '', amountLost: '', upiId: '', phone: '', url: '', messageText: '' })
              setScreenshot(null)
              setPreview('')
            }}
          >
            Report another
          </button>
        </div>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t('report', lang)} subtitle="Give us the details so others can be warned and reviewers can act." />

      {location.state && (
        <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-risk-medium ring-1 ring-amber-200">
          We filled in what the checker found. Check it and add what happened.
        </div>
      )}

      <Card>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" required>
              <select name="category" value={form.category} onChange={change} className={fieldClass}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Scam type" required>
              <select name="scamType" value={form.scamType} onChange={change} className={fieldClass}>
                <option value="">Select scam type</option>
                {SCAM_TYPES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
          </div>

          <Field label="What happened?" required>
            <textarea name="description" rows={4} placeholder="Explain what happened…" value={form.description} onChange={change} className={fieldClass} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount lost (₹)">
              <input type="number" name="amountLost" min="0" inputMode="numeric" placeholder="0" value={form.amountLost} onChange={change} className={fieldClass} />
            </Field>
            <Field label="Scammer UPI ID">
              <input name="upiId" placeholder="example@upi" value={form.upiId} onChange={change} className={fieldClass} />
            </Field>
            <Field label="Scammer phone number">
              <input name="phone" type="tel" placeholder="+91XXXXXXXXXX" value={form.phone} onChange={change} className={fieldClass} />
            </Field>
            <Field label="Suspicious link">
              <input name="url" placeholder="https://…" value={form.url} onChange={change} className={fieldClass} />
            </Field>
          </div>

          <Field label="Scam message / SMS text">
            <textarea name="messageText" rows={3} placeholder="Paste the message here…" value={form.messageText} onChange={change} className={fieldClass} />
          </Field>

          <div>
            <span className={labelClass}>Screenshot (optional)</span>
            <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-navy-200 px-4 py-6 text-center text-navy-500 transition hover:border-navy-300 hover:bg-navy-50">
              <Upload className="h-6 w-6" />
              <span className="text-sm font-medium">{screenshot ? screenshot.name : 'Upload scam evidence'}</span>
              <input type="file" accept="image/*" onChange={handleScreenshot} className="sr-only" />
            </label>
            {preview && <img src={preview} alt="Evidence preview" className="mt-3 max-h-48 rounded-xl object-contain ring-1 ring-navy-100" />}
          </div>

          {error && <p className="text-sm font-medium text-risk-high">{error}</p>}

          <button type="submit" className={`${btnPrimary} w-full`}>Submit report</button>
          <p className="text-center text-xs text-navy-500">
            Only share evidence you're allowed to share. Screenshots are preview-only for now and aren't saved.
          </p>
        </form>
      </Card>
    </div>
  )
}
