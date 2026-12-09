import { EXTRA_TYPE_KEYWORDS } from './extraRules.js';
// Core keyword patterns that back up the sentence-level phrases in src/data/phrases.js.
// Latin entries cover English + Hinglish. "re:" prefix = raw regex.

export const TACTIC_KEYWORDS = {
  urgency: [
    // en
    'immediately', 'urgent', 'urgently', 'today', 'tonight', 'asap', 'right away', 'right now', 'last chance',
    'final notice', 'final warning', 'deadline', 'expires', 'expiring', 'expire', 'hurry', 'act now', 'verify now',
    'pay now', 'update now', 'call now', 'click now', 'without delay', 'do not delay',
    're:within\\s+\\d+\\s*(?:min(?:ute)?s?|hours?|hrs?)', 're:before\\s+\\d{1,2}\\s*(?:pm|am)', 're:in\\s+\\d+\\s*min(?:ute)?s',
    // hinglish
    'turant', 'jaldi', 'aaj hi', 'aaj raat', 'foran', 'abhi',
    // hi
    'तुरंत', 'तत्काल', 'अभी', 'आज ही', 'आज रात', 'जल्द', 'फौरन',
    // mr
    'लगेच', 'आत्ताच', 'आजच', 'तातडीने', 'ताबडतोब', 'आज रात्री',
  ],
  threat: [
    're:block(?:ed)?', 're:suspend(?:ed)?', 'suspension', 'frozen', 'freeze', 're:deactivat\\w*', 're:terminat\\w*',
    're:disconnect\\w*', 'cut off', 'power cut', 're:arrest(?:ed)?', 'digital arrest', 'legal action', 'warrant',
    're:case\\s+(?:has\\s+been\\s+)?(?:filed|registered)', 'fir', 'penalty', 'seized', 'blacklisted',
    // hinglish
    'band ho jayega', 'band ho jayegi', 'band kar diya', 'block ho', 'cut ho jayega', 'giraftar', 'giraftaar', 'police case',
    // hi
    'ब्लॉक', 'बंद हो जाएगा', 'बंद कर दी जाएगी', 'फ्रीज़', 'गिरफ्तार', 'कानूनी कार्रवाई', 'काट दिया', 'जुर्माना', 'निलंबित',
    // mr
    'बंद केले जाईल', 'बंद होईल', 'गोठव', 'अटक', 'कारवाई', 'खंडित', 'दंड',
  ],
  // OTP mentions only count when a "share/send/tell" verb is near and no "do not share" is near (see text.js).
  otp_mention: [
    'otp', 'one time password', 'one-time password', 'cvv', 'pin', 'upi pin', 'mpin', 'atm pin', 'verification code',
    'password', 'login code', 'security code',
    'ओटीपी', 'पिन', 'सत्यापन कोड', 'पासवर्ड', 'पडताळणी कोड',
  ],
  otp_verb: [
    'share', 'send', 'tell', 'give', 'provide', 'enter', 'reply', 'forward', 'read out', 'type', 'confirm',
    'bata', 'batao', 'bata do', 'bhejo', 'bhej do', 'do', 'dijiye', 'share karo', 'daalo', 'dalo',
    'बताएं', 'बताइए', 'भेजें', 'दें', 'साझा', 'दर्ज', 'सांगा', 'पाठवा', 'द्या', 'शेअर', 'टाका',
  ],
  otp_negation: [
    'do not', "don't", 'dont', 'never', 'not share', 'mat', 'na karein', 'na kare', 'kabhi', 'न करें', 'न बताएं', 'कभी', 'नका', 'करू नये',
  ],
  reward: [
    're:won', 'winner', 'prize', 'lottery', 'lucky draw', 'cashback', 'reward', 'bonus', 'refund', 'gift',
    'congratulations', 'jackpot', 'kbc', 're:claim(?:ed)?', 'free gift', 'guaranteed returns', 'guaranteed return', 'double your money',
    'inaam', 'jeeta', 'jeet',
    'इनाम', 'लॉटरी', 'कैशबैक', 'बोनस', 'रिफंड', 'जीत', 'बक्षीस', 'कॅशबॅक', 'परतावा',
  ],
};

// Job / task scams (see text.js: advance_fee, task_bait).
// Advance fee: you must pay first to unlock work or to withdraw "earnings".
export const ADVANCE_FEE = [
  're:(?:deposit|pay|recharge|invest|transfer)\\b[^.!?\\n]{0,30}\\b(?:to\\s+unlock|to\\s+withdraw|to\\s+activate|to\\s+release|to\\s+start\\s+(?:the\\s+)?tasks?|activation|registration|withdrawal|refundable|premium\\s+tasks?)',
  're:deposit\\b[^.!?\\n]{0,30}\\bto\\s+continue',
  're:(?:activation|registration|joining|withdrawal|processing|unlock|security)\\s+(?:fee|charges?|amount|deposit)',
  'refundable deposit', 're:refundable\\s+(?:verification\\s+)?(?:fee|amount)',
  // hinglish / hi / mr
  're:(?:deposit|jama)\\s+karo\\b[^.!?\\n]{0,25}(?:unlock|withdraw|task)', 'unlock karne ke liye pay',
  'जमा करें और', 'शुल्क जमा', 'जमा राशि', 'शुल्क भरा', 'रक्कम जमा',
]
// Task bait: easy money for liking / rating, daily earnings, commissions, Telegram task groups.
export const TASK_BAIT = [
  're:earn\\s+(?:up\\s+to\\s+)?(?:rs\\.?|₹|inr)\\s*[\\d,]+(?:\\s*(?:daily|per\\s+day|a\\s+day|every\\s+day))?',
  're:(?:rs\\.?|₹|inr)\\s*[\\d,]+\\s*(?:daily|per\\s+day|a\\s+day|every\\s+day|per\\s+task)',
  're:earn\\s+[\\d,]{3,}\\s*(?:per\\s+day|daily|a\\s+day|every\\s+day|per\\s+task)', 're:task[\\s-]based', 'guaranteed income', 'daily income', 'guaranteed daily', 'daily earning', 'daily earnings',
  're:(?:by\\s+|for\\s+)?(?:liking|like|rating|rate|reviewing|subscribing\\s+to)\\s+(?:youtube\\s+)?(?:posts|videos|products|hotels|reviews|channels)',
  're:task\\s+commission', 're:commission\\s+(?:per|on\\s+each|for\\s+every)\\s+task', 'prepaid task', 'merchant task', 'premium tasks',
  // hinglish / hi / mr
  'ghar baithe', 'roz kamao', 're:roz\\s+[\\d,]+', 'like karke paise', 're:(?:videos?|posts?)\\s+like\\s+karo',
  'हर दिन निश्चित कमाई', 'घर बैठे', 'रोज़ कमाई', 'टास्क पूरा', 'दररोज निश्चित कमाई', 'लाईक करून',
]

// Supporting signals: only count when a real task-bait signal is also present
// ("join our Telegram channel for news" or "work from home at Infosys" alone are fine).
export const TASK_SUPPORT = [
  're:(?:join|add\\s+you\\s+to)\\s+(?:our\\s+|the\\s+|my\\s+)?telegram', 're:telegram\\s+(?:group|channel|task|id)', 'telegram group join karo',
  'work from home', 'part time job', 'part-time job', 'part time work',
]

// "Enter PIN to receive money" — the single most reliable UPI scam tell.
export const PIN_TO_RECEIVE = [
  /(?:enter|share|type|input|put|daal\w*|dalo|डालें|दर्ज|टाका|सांगा|बताएं|batao|bata)[^.!?\n]{0,30}(?:upi\s*)?(?:pin|पिन|PIN)[^.!?\n]{0,40}(?:receive|get|credit|claim|accept|refund|milega|paane|lene|पाने|पाएं|प्राप्त|मिळवण्यासाठी|मिळेल)/giu,
  /(?:receive|get|credit|claim|accept|refund|milega|paane|lene|पाने|प्राप्त|मिळवण्यासाठी)[^.!?\n]{0,40}(?:enter|share|type|daal\w*|dalo|डालें|दर्ज|टाका|सांगा|बताएं|batao|bata)[^.!?\n]{0,15}(?:upi\s*)?(?:pin|पिन|PIN)/giu,
];

/** Keywords that hint at the scam type (used for scamType scoring alongside phrases). */
export const TYPE_KEYWORDS = {
  kyc: ['kyc', 'pan card', 'pan', 'aadhaar', 'aadhar', 'bank account', 'netbanking', 'yono', 'केवाईसी', 'आधार', 're:re-?kyc'],
  electricity: ['electricity', 'bijli', 'meter', 'power', 'electric bill', 'light bill', 'mseb', 'msedcl', 'bescom', 'बिजली', 'मीटर', 'वीज', 'वीजजोडणी'],
  digital_arrest: ['police', 'cbi', 'customs', 'narcotics', 'court', 'investigation', 'parcel', 'drugs', 'video call', 'ed', 'trai', 'money laundering', 'पुलिस', 'जांच', 'पोलीस', 'तपास'],
  job_task: ['task', 'tasks', 'job', 'earn', 'earnings', 'salary', 'part time', 'part-time', 'work from home', 'like posts', 'liking', 'youtube', 'telegram', 'deposit', 'income', 'commission', 'नौकरी', 'कमाई', 'टास्क'],
  upi_refund: ['upi', 'refund', 'qr', 'scan', 'collect request', 'cashback', 'gpay', 'phonepe', 'paytm', 'यूपीआई', 'रिफंड', 'परतावा'],
  ...EXTRA_TYPE_KEYWORDS,
};
