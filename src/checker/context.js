// Statement analysis: read each sentence for what it is DOING (asking you to act, warning you, asking a
// question, or just stating something) instead of counting keywords alone. Pure functions.
//
// - Keywords inside a safety warning ("never share your OTP", "beware of fraudsters") count 1/4.
// - Keywords inside a question ("what is a trojan?") count 1/2.
// - A risky ask (share / click / install / scan / enter / transfer / call…) combined with pressure
//   (deadline, threat, reward, "now", "or else") adds the `pressured_request` rule.
import { findAll, keywordRegex } from './util.js';

// ---------- sentences ----------

/** Split into sentences with offsets (., !, ?, ।, newlines). */
export function splitSentences(text) {
  const out = [];
  const re = /[^.!?।\n]+[.!?।]*/g;
  for (const m of text.matchAll(re)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const t = raw.trim();
    if (t) out.push({ start: m.index + lead, end: m.index + lead + t.length, text: t });
  }
  return out;
}

// ---------- sentence kinds ----------

// Risky things a message can ask YOU to do. Paying a bill alone is not in here (genuine reminders say "pay").
const ASK_EN = ['share', 'send', 'tell', 'give', 'forward', 'reply', 'enter', 'type', 'install', 'download', 'scan', 'approve', 'accept', 'click', 'tap', 'open', 'visit', 'login', 'log in', 'sign in', 'verify', 'update', 'transfer', 'deposit', 'call', 'dial', 'read out', 'confirm'];
const ASK_RE = new RegExp(
  // imperative at the start of the sentence (after "please / kindly / dear x, / now")
  `^(?:(?:please|kindly|pls|plz|dear\\s+\\w+,?|sir,?|madam,?|now|immediately|urgently)\\s+)*(?:${ASK_EN.join('|').replace(/ /g, '\\s+')})\\b` +
  // "you must / need to / have to / should <ask>"
  `|\\byou\\s+(?:must|need\\s+to|have\\s+to|should|are\\s+required\\s+to)\\s+(?:\\w+\\s+)?(?:${ASK_EN.join('|').replace(/ /g, '\\s+')})\\b` +
  `|\\bclick\\s+(?:here|the\\s+link|below)\\b|\\bcall\\s+(?:us|now|this\\s+number|immediately)\\b|\\bstay\\s+on\\s+(?:the\\s+)?(?:call|line|video)\\b`,
  'i',
);
const ASK_OTHER = keywordRegex([
  // hinglish
  'bhejo', 'bhej do', 'batao', 'bata do', 'share karo', 'click karo', 'daalo', 'dalo', 'install karo', 'download karo', 'scan karo', 'transfer karo', 'call karo', 'verify karo', 'update karo',
  // hindi
  'भेजें', 'भेजिए', 'बताएं', 'बताइए', 'बताओ', 'डालें', 'साझा करें', 'शेयर करें', 'क्लिक करें', 'इंस्टॉल करें', 'डाउनलोड करें', 'स्कैन करें', 'ट्रांसफर करें', 'कॉल करें', 'अपडेट करें',
  // marathi
  'पाठवा', 'सांगा', 'द्या', 'टाका', 'शेअर करा', 'क्लिक करा', 'इंस्टॉल करा', 'डाउनलोड करा', 'स्कॅन करा', 'ट्रान्सफर करा', 'कॉल करा', 'अपडेट करा',
]);

const WARN = keywordRegex([
  'never', 'do not', "don't", 'dont', 'beware', 're:avoid\\s+(?:clicking|sharing|opening|giving|replying|answering|such|these|scams?|fraud)', 'be careful', 'be alert', 'stay alert', 'watch out', 'is a scam', 'is a fraud',
  'are scams', 'scam alert', 'fraud alert', 'scammer', 'scammers', 'fraudster', 'fraudsters', 'criminals', 'cybercrime.gov.in', '1930',
  're:report\\s+(?:it|this|them|such)', 're:will\\s+never\\s+ask',
  // hinglish
  'kabhi nahi', 'kabhi na', 'mat karo', 'mat do', 'mat batao', 'savdhan', 'sawdhan', 'dhokhebaaz',
  // hindi
  'कभी न', 'कभी भी न', 'न करें', 'न दें', 'न बताएं', 'सावधान', 'धोखेबाज़', 'धोखेबाज', 'ठग', 'कभी नहीं माँगता', 'कभी नहीं मांगता',
  // marathi
  'कधीही', 'करू नका', 'देऊ नका', 'सांगू नका', 'सावध', 'फसवणूक करणारे', 'कधीच मागत नाही',
]);
// Secrecy is a scam tactic, not a warning: "do not tell anyone", "kisi ko mat batana".
const SECRECY = keywordRegex([
  're:(?:do\\s+not|don\'t|never)\\s+(?:tell|inform|contact|call|disconnect)\\s+(?:anyone|anybody|your\\s+family|the\\s+police|your\\s+bank)',
  're:keep\\s+(?:this|it)\\s+(?:secret|confidential)', 'kisi ko mat', 'kisi ko na', 'किसी को न', 'किसी को मत', 'कोणालाही सांगू नका',
]);
// Someone describing what happened to them ("my phone got hacked", "I shared the OTP"): full weight, even as a question.
const INCIDENT = new RegExp(
  '\\b(?:my|our)\\s+(?:phone|mobile|laptop|computer|pc|account|bank\\s+account|card|whatsapp|instagram|facebook|email|upi|money|savings|data|device)\\b.{0,40}\\b(?:got|has|have|had|was|were|is|been|hacked|infected|blocked|debited|stolen|compromised|leaked|locked)\\b' +
  '|\\bi\\s+(?:have\\s+|just\\s+|already\\s+)?(?:lost|clicked|shared|installed|gave|paid|sent|entered|downloaded|scanned|transferred|told)\\b' +
  '|\\bmera\\b.{0,30}(?:ho\\s+gaya|hack|kat\\s+gaye|chala\\s+gaya)|\\bmaine\\b.{0,30}(?:de\\s+diya|bata\\s+diya|click\\s+kiya|install\\s+kiya|bhej\\s+diya)' +
  '|(?:मेरा|मेरे|मेरी|मैंने).{0,30}(?:हो\\s+गया|हैक|कट\\s+गए|दे\\s+दिया|बता\\s+दिया|भेज\\s+दिया)' +
  '|(?:माझ[ाेी]|मी).{0,30}(?:झाल[ाेी]|हॅक|दिल[ाेी]|सांगितल[ाेी]|पाठवल[ाेी])',
  'i',
);
const CREDENTIAL = /\b(?:otp|pin|cvv|password|passcode|upi\s+pin|mpin)\b|ओटीपी|पिन|पासवर्ड|OTP|PIN/i;
const QUESTION_START = /^(?:what|how|why|is|are|can|could|should|does|do\s+i|did|which|when|where|who|kya|kaise|kyun|kyon|क्या|कैसे|क्यों|काय|कसे|का\s)/i;

/**
 * @returns {'request'|'warning'|'question'|'incident'|'statement'}
 * Order matters: secrecy beats warning (it is a tactic), a risky ask beats a question.
 */
export function sentenceKind(s) {
  const t = s.trim();
  // "tell no one" is a scam demand, unless what must not be shared is a credential ("tell no one your OTP" = advice)
  const secrecy = findAll(t, SECRECY).length > 0 && !CREDENTIAL.test(t);
  const ask = secrecy || ASK_RE.test(t) || findAll(t, ASK_OTHER).length > 0; // "tell no one" is a demand too
  const warn = !secrecy && findAll(t, WARN).length > 0;
  if (warn) return 'warning';
  if (ask) return 'request';
  if (INCIDENT.test(t)) return 'incident';
  if (/\?\s*$/.test(t) || QUESTION_START.test(t)) return 'question';
  return 'statement';
}
export const hasSecrecy = (t) => findAll(t, SECRECY).length > 0 && !CREDENTIAL.test(t);

const PRESSURE_IN_SENTENCE = keywordRegex([
  'now', 'immediately', 'today', 'tonight', 'urgent', 'urgently', 'asap', 'quickly', 'right away', 'within', 'before', 'otherwise',
  're:or\\s+(?:else|your|you|it|the)', 'last chance', 'turant', 'jaldi', 'abhi', 'तुरंत', 'अभी', 'आज', 'लगेच', 'आत्ताच', 'आजच',
]);

export const FACTOR = { warning: 0.25, question: 0.5, request: 1, incident: 1, statement: 1 };
const RISK_ORDER = { request: 5, incident: 4, statement: 3, question: 2, warning: 1 };
const sevOf = (w) => (w >= 30 ? 'high' : w >= 15 ? 'medium' : 'low');

// Rules a risky ask can be about (an action on credentials, a link, an app, money to someone).
const DANGER_RULES = new Set([
  'otp_request', 'pin_to_receive', 'link_in_message', 'brand_impersonation', 'lookalike_domain', 'http_link', 'ip_link', 'at_symbol',
  'punycode', 'shortener', 'suspicious_tld', 'device_compromise', 'remote_access', 'account_takeover', 'advance_fee', 'fake_customer_care',
  'id_update', 'delivery_fee', 'reward', 'lottery_prize', 'investment_doubling', 'task_bait', 'upi_name_mismatch',
]);
const PRESSURE_RULES = new Set(['urgency', 'threat', 'reward', 'lottery_prize', 'investment_doubling', 'sextortion', 'loan_harassment']);

/**
 * Read the statement and adjust flags in place.
 * @param {string} text   the message (links may be masked)
 * @param {object[]} flags engine flags with `matches`
 * @returns {{ sentences: {start,end,text,kind}[], pressured: null | { sentence: string } }}
 */
export function analyseContext(text, flags) {
  const sentences = splitSentences(text).map((s) => ({ ...s, kind: sentenceKind(s.text) }));
  const at = (pos) => sentences.find((s) => pos >= s.start && pos < s.end);

  for (const f of flags) {
    if (!f.matches?.length) continue;
    const kinds = f.matches.map((m) => at(m.start)?.kind || 'statement');
    // the riskiest reading wins: one match in a request/statement keeps full weight
    const kind = kinds.sort((a, b) => RISK_ORDER[b] - RISK_ORDER[a])[0];
    const factor = FACTOR[kind];
    f.context = kind;
    if (factor < 1) {
      f.baseWeight = f.weight;
      f.weight = Math.max(1, Math.round(f.weight * factor));
      f.severity = sevOf(f.weight);
    }
  }

  // Risky ask + pressure + something dangerous to act on = the core of most scams.
  const asks = sentences.filter((s) => s.kind === 'request');
  const live = flags.filter((f) => !f.baseWeight);
  // secrecy ("tell no one, stay on the call") is itself dangerous: it cuts you off from help
  const danger = live.some((f) => DANGER_RULES.has(f.id)) || asks.some((x) => hasSecrecy(x.text));
  const pressure = live.some((f) => PRESSURE_RULES.has(f.id)) || asks.some((s) => findAll(s.text, PRESSURE_IN_SENTENCE).length > 0);
  const pressured = asks.length && danger && pressure ? { sentence: asks[0].text, start: asks[0].start, end: asks[0].end } : null;
  return { sentences, pressured };
}
