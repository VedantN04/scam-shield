// One-tap demo inputs per Check tab. All synthetic (.invalid domains, demo numbers from seedReports.json).
import { HINDI_EXAMPLE } from './links.js'

export const SAMPLES = {
  message: [
    {
      id: 'kyc',
      label: 'KYC SMS',
      value:
        'Dear customer, your SBI account will be BLOCKED today due to pending KYC. Update immediately at http://sbi-kyc-update.xyz/verify or share the OTP sent to your mobile.',
    },
    { id: 'hindi', label: 'हिंदी', value: HINDI_EXAMPLE },
    { id: 'hinglish', label: 'Hinglish', value: 'Aapka KYC band ho jayega. OTP agent ko bhejo aur account verify karo.' },
    { id: 'pin', label: 'PIN to receive', value: 'Refund approved. Enter your UPI PIN to receive the amount in your account.' },
    { id: 'link', label: 'Fake link', value: 'http://www.sbi.co.in@sbl-netbanking.top/login' },
    { id: 'job', label: 'Job offer', value: 'Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.' },
    { id: 'safe', label: 'Safe SMS', value: 'Your OTP for txn of Rs 500 is 482913. Do not share it with anyone. -HDFC Bank' },
  ],
  // Real images in public/sample-qr/ — clicking one runs the actual image -> jsQR -> engine path.
  qrImages: [
    { id: 'shop', labelKey: 'qr_shop', src: '/sample-qr/01-normal-shop-upi.png' },
    { id: 'refund', labelKey: 'qr_refund', src: '/sample-qr/02-suspicious-refund-upi.png' },
    { id: 'link', labelKey: 'qr_link', src: '/sample-qr/03-lookalike-url.png' },
  ],
  phone: [
    { id: 'reported', label: 'Reported number', value: '+91-00000-10001' },
    { id: 'foreign', label: '+92 call', value: '+92 301 2345678' },
    { id: 'cambodia', label: '+855 call', value: '+855 12 345 678' },
    { id: 'tele', label: '140 telemarketer', value: '1401234567' },
    { id: 'normal', label: 'Normal mobile', value: '98765 43210' },
  ],
}
