import { EXTRA_RULE_TEXT, EXTRA_RULE_WEIGHTS } from './extraRules.js';
import ruleText from '../data/ruleText.js';

/** Points per rule. Score = sum of fired rules, capped at 100. Tune here. */
export const WEIGHTS = {
  // text tactics
  otp_request: 30,
  pin_to_receive: 35,
  threat: 20,
  urgency: 15,
  reward: 15,
  link_in_message: 10,
  advance_fee: 30, // job/task: pay first to unlock work or withdraw
  task_bait: 20, // job/task: daily earnings, liking posts, commissions, Telegram groups
  // url
  http_link: 10,
  ip_link: 25,
  at_symbol: 25,
  punycode: 25,
  suspicious_tld: 15,
  shortener: 15,
  brand_impersonation: 30,
  lookalike_domain: 35,
  // upi
  upi_name_mismatch: 30,
  upi_reported: 35,
  upi_random_vpa: 10,
  upi_prefilled_amount: 15,
  upi_note_bait: 20,
  similar_report: 25,
  pressured_request: 15, // a risky ask (share / click / install…) made under pressure; see context.js
  // phone
  phone_reported: 25, // + 5 per extra report, see phone.js
  phone_blocked: 40,
  phone_foreign_code: 30,
  phone_telemarketing: 10,
  phone_invalid: 20,
  ...EXTRA_RULE_WEIGHTS, // src/checker/extraRules.js
};

/**
 * Text for rule ids that aren't in src/data/ruleText.js (same en/hi/mr shape).
 * hi/mr drafted by Vedant — Akshita to review; move into ruleText.js when she does.
 */
const EXTRA_TEXT = {
  at_symbol: {
    en: { label: '"@" hides the real address', explanation: 'Everything before "@" in a link is ignored by the browser, so the link actually opens the site after the "@".' },
    hi: { label: '"@" असली पता छिपाता है', explanation: 'लिंक में "@" से पहले का हिस्सा ब्राउज़र अनदेखा करता है, इसलिए लिंक असल में "@" के बाद वाली साइट खोलता है।' },
    mr: { label: '"@" खरा पत्ता लपवतो', explanation: 'लिंकमधील "@" आधीचा भाग ब्राउझर दुर्लक्षित करतो, त्यामुळे लिंक प्रत्यक्षात "@" नंतरची साइट उघडते.' },
  },
  punycode: {
    en: { label: 'Disguised characters in link', explanation: 'The domain uses look-alike characters from other alphabets (xn--) to imitate a familiar name.' },
    hi: { label: 'लिंक में छिपे हुए अक्षर', explanation: 'डोमेन किसी जाने-पहचाने नाम की नकल के लिए दूसरी लिपियों के मिलते-जुलते अक्षरों (xn--) का उपयोग करता है।' },
    mr: { label: 'लिंकमध्ये वेशांतरित अक्षरे', explanation: 'ओळखीच्या नावाची नक्कल करण्यासाठी डोमेन इतर लिपींतील सारखी दिसणारी अक्षरे (xn--) वापरतो.' },
  },
  brand_impersonation: {
    en: { label: 'Brand name in unofficial domain', explanation: 'The link uses a well-known brand name, but it is not that brand\u2019s official website.' },
    hi: { label: 'अनधिकृत डोमेन में ब्रांड का नाम', explanation: 'लिंक में किसी प्रसिद्ध ब्रांड का नाम है, लेकिन यह उस ब्रांड की आधिकारिक वेबसाइट नहीं है।' },
    mr: { label: 'अनधिकृत डोमेनमध्ये ब्रँडचे नाव', explanation: 'लिंकमध्ये प्रसिद्ध ब्रँडचे नाव आहे, पण ही त्या ब्रँडची अधिकृत वेबसाइट नाही.' },
  },
  upi_note_bait: {
    en: { label: 'Payment note mentions refund / prize / KYC', explanation: 'Real refunds and prizes never ask you to pay or scan a QR code; paying sends money out of your account.' },
    hi: { label: 'भुगतान नोट में रिफंड / इनाम / KYC', explanation: 'असली रिफंड या इनाम के लिए कभी भुगतान या QR स्कैन नहीं करना पड़ता; भुगतान करने से पैसे आपके खाते से जाते हैं।' },
    mr: { label: 'पेमेंट नोटमध्ये परतावा / बक्षीस / KYC', explanation: 'खरा परतावा किंवा बक्षीस मिळवण्यासाठी कधीही पैसे भरावे किंवा QR स्कॅन करावा लागत नाही; पैसे भरल्यास ते तुमच्या खात्यातून जातात.' },
  },
  advance_fee: {
    en: { label: 'Pay first to earn / withdraw', explanation: 'Real jobs never ask you to deposit money to unlock tasks or withdraw your earnings. This is how task scams take your money.' },
    hi: { label: 'कमाने / निकालने के लिए पहले भुगतान', explanation: 'असली नौकरी में टास्क खोलने या कमाई निकालने के लिए पैसे जमा नहीं करवाए जाते। टास्क स्कैम इसी तरह पैसे लेते हैं।' },
    mr: { label: 'कमाई / पैसे काढण्यासाठी आधी पैसे भरा', explanation: 'खरी नोकरी टास्क सुरू करण्यासाठी किंवा कमाई काढण्यासाठी पैसे जमा करायला सांगत नाही. टास्क फसवणूक अशीच पैसे घेते.' },
  },
  task_bait: {
    en: { label: 'Easy-money task offer', explanation: 'Promises of daily earnings for liking posts, rating products or Telegram tasks are the hook of fake job scams.' },
    hi: { label: 'आसान कमाई वाला टास्क ऑफ़र', explanation: 'पोस्ट लाइक करने, प्रोडक्ट रेट करने या Telegram टास्क के बदले रोज़ कमाई का वादा नकली नौकरी स्कैम का चारा है।' },
    mr: { label: 'सोप्या कमाईची टास्क ऑफर', explanation: 'पोस्ट लाईक करणे, प्रॉडक्ट रेट करणे किंवा Telegram टास्कसाठी रोज कमाईचे आमिष हे बनावट नोकरी फसवणुकीचे जाळे आहे.' },
  },
  pressured_request: {
    en: { label: 'Risky ask under pressure', explanation: 'It asks you to act (share, click, install, scan, transfer…) while pushing a deadline, threat or reward. That combination is the core of most scams.' },
    hi: { label: 'दबाव में जोखिम भरी माँग', explanation: 'यह आपसे कुछ करने (साझा करना, क्लिक, इंस्टॉल, स्कैन, ट्रांसफर…) को कहता है और साथ में समय सीमा, धमकी या इनाम का दबाव डालता है। ज़्यादातर स्कैम इसी मेल पर चलते हैं।' },
    mr: { label: 'दबावाखाली धोकादायक मागणी', explanation: 'हे तुम्हाला काहीतरी करायला (शेअर, क्लिक, इंस्टॉल, स्कॅन, ट्रान्सफर…) सांगते आणि सोबत मुदत, धमकी किंवा बक्षिसाचा दबाव टाकते. बहुतेक फसवणुकी याच जोडीवर चालतात.' },
  },
  similar_report: {
    en: { label: 'Matches a reported scam', explanation: 'This closely matches a scam other users have reported (demo data; unverified).' },
    hi: { label: 'रिपोर्ट किए गए स्कैम से मेल', explanation: 'यह अन्य उपयोगकर्ताओं द्वारा रिपोर्ट किए गए स्कैम से काफी मिलता है (डेमो डेटा; अपुष्ट)।' },
    mr: { label: 'नोंदवलेल्या फसवणुकीशी जुळते', explanation: 'हे इतर वापरकर्त्यांनी नोंदवलेल्या फसवणुकीशी जवळून जुळते (डेमो डेटा; अपुष्ट).' },
  },
  phone_invalid: {
    en: { label: 'Not a valid Indian mobile number', explanation: 'This does not match the format of an Indian mobile number; it may be spoofed or fake.' },
    hi: { label: 'मान्य भारतीय मोबाइल नंबर नहीं', explanation: 'यह भारतीय मोबाइल नंबर के प्रारूप से मेल नहीं खाता; यह नकली या बदला हुआ हो सकता है।' },
    mr: { label: 'वैध भारतीय मोबाईल क्रमांक नाही', explanation: 'हा भारतीय मोबाईल क्रमांकाच्या स्वरूपाशी जुळत नाही; तो बनावट किंवा बदललेला असू शकतो.' },
  },
};

/** Localized { label, explanation }: ruleText.js first, then EXTRA_TEXT; falls back to English. */
export function ruleLabel(id, lang = 'en') {
  const entry = ruleText[id] || EXTRA_TEXT[id] || EXTRA_RULE_TEXT[id];
  return (entry && (entry[lang] || entry.en)) || { label: id, explanation: '' };
}

const severityOf = (w) => (w >= 30 ? 'high' : w >= 15 ? 'medium' : 'low');

/**
 * @param {string} id rule id
 * @param {{ lang?: string, matches?: Array, detail?: string, weight?: number }} opts
 *   detail: English, input-specific sentence (e.g. "sbl-netbanking.top looks like sbi.co.in").
 */
export function makeFlag(id, { lang = 'en', matches = [], detail, weight } = {}) {
  const w = weight ?? WEIGHTS[id] ?? 10;
  const { label, explanation } = ruleLabel(id, lang);
  const flag = { id, label, explanation, severity: severityOf(w), weight: w, matches };
  if (detail) flag.detail = detail;
  return flag;
}

export const riskOf = (score) => (score > 60 ? 'high' : score >= 30 ? 'medium' : 'low');

/** Decisive signs: any one of these (at full weight, i.e. not inside a safety warning / question) is severe. */
export const CRITICAL_RULES = new Set([
  'otp_request', 'pin_to_receive', 'pressured_request', 'money_lost', 'sextortion', 'upi_reported', 'phone_reported', 'phone_blocked',
]);

/**
 * Overall level of a statement (used by every UI):
 *   'high'   (red, severe)    score > 60, or a decisive sign at full weight
 *   'medium' (yellow)         score 30–60
 *   'low'    (green, no risk) score < 30
 */
export function levelOf(score, flags = []) {
  if (score > 60 || flags.some((f) => CRITICAL_RULES.has(f.id) && !f.baseWeight)) return 'high';
  return riskOf(score);
}
