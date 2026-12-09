import { ShieldAlert } from 'lucide-react'

// Hinglish scam SMS; `true` marks the risky parts.
const SMS = [
  ['Aapka ', false],
  ['KYC band ho jayega', true],
  [', ', false],
  ['abhi', true],
  [' ', false],
  ['link pe click karein', true],
  [': ', false],
  ['http://sbi-kyc-verify.in/update', 'url'],
  ['. ', false],
  ['24 ghante', true],
  [' me update nahi kiya to ', false],
  ['account block', true],
  [' ho jayega.', false],
]

export default function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[320px]" aria-label="Example: a scam SMS flagged as high risk">
      {/* Phone body */}
      <div className="rounded-[2.6rem] border border-border-strong bg-[#0d1528] p-2.5 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.03)_inset]">
        <div className="overflow-hidden rounded-[2.1rem] bg-[#0a101d]">
          {/* Status bar + notch */}
          <div className="relative flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-semibold text-muted">
            <span>9:41</span>
            <span className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
            <span>5G ▮▮▮</span>
          </div>
          {/* Thread header */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-muted">VM</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">VM-SBIUPD</p>
              <p className="text-[11px] text-faint">Text message · Today</p>
            </div>
          </div>
          {/* Messages */}
          <div className="space-y-3 px-4 pt-4 pb-16">
            <div className="max-w-[92%] rounded-2xl rounded-tl-md bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-fg">
              {SMS.map(([text, risky], i) =>
                risky ? (
                  <mark key={i} className={`rounded bg-danger/20 px-0.5 font-semibold text-red-300 underline decoration-danger/70 decoration-wavy underline-offset-2 ${risky === 'url' ? 'break-all' : ''}`}>
                    {text}
                  </mark>
                ) : (
                  <span key={i}>{text}</span>
                ),
              )}
            </div>
            <p className="pl-1 text-[10px] text-faint">10:12 am</p>
            <div className="flex flex-wrap gap-1.5">
              {['Urgency', 'Threat', 'Lookalike link'].map((f) => (
                <span key={f} className="rounded-full border border-danger/30 bg-danger/10 px-2 py-0.5 text-[10.5px] font-semibold text-red-300">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating risk badge */}
      <div className="absolute -right-2 -bottom-6 flex items-center gap-2.5 rounded-2xl border border-danger/40 bg-[#1a0f17]/95 px-3.5 py-2.5 shadow-[0_12px_40px_-8px_rgb(239_68_68/0.55)] backdrop-blur sm:-right-8">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger/15 text-danger">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-red-300/80 uppercase">Scam Shield</p>
          <p className="text-base leading-tight font-bold text-danger">High risk · 86</p>
        </div>
      </div>
    </div>
  )
}
