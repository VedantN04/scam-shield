// One-tap demo inputs. All synthetic (.invalid domains, demo numbers from seedReports.json).
import manifest from '../../../public/sample-qr/manifest.json'

const qr = (file) => manifest.examples.find((e) => e.file === file)?.payload ?? ''

export const SAMPLES = [
  {
    id: 'kyc',
    label: 'KYC SMS',
    value:
      'Dear customer, your SBI account will be BLOCKED today due to pending KYC. Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.',
  },
  { id: 'hindi', label: 'हिंदी', value: 'आपका खाता आज ब्लॉक हो जाएगा। तुरंत केवाईसी अपडेट करें, ओटीपी हमें बताएं।' },
  { id: 'pin', label: 'PIN to receive', value: 'Refund approved. Enter your UPI PIN to receive the amount in your account.' },
  { id: 'link', label: 'Fake link', value: 'http://www.sbi.co.in@sbl-netbanking.top/login' },
  { id: 'qr', label: 'Refund QR', value: qr('02-suspicious-refund-upi.png') },
  { id: 'phone', label: 'Reported number', value: '+91-00000-10001' },
  { id: 'job', label: 'Job offer', value: 'Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.' },
  { id: 'safe', label: 'Safe SMS', value: 'Your OTP for txn of Rs 500 is 482913. Do not share it with anyone. -HDFC Bank' },
]
