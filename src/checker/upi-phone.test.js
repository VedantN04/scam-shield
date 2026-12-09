import { describe, it, expect } from 'vitest';
import QRCode from 'qrcode';
import { checkInputSync as check, decodeQr } from './index.js';
import { parseUpi } from './upi.js';
import { normalizePhone } from './phone.js';
import { findSimilarReports } from './reports.js';
import manifest from '../../public/sample-qr/manifest.json' with { type: 'json' };

const ids = (r) => r.flags.map((f) => f.id).sort();
const expectValidPositions = (r) => {
  for (const f of r.flags) for (const m of f.matches) expect(r.input.slice(m.start, m.end)).toBe(m.text);
};

describe('UPI', () => {
  it('parses upi:// with encoded params and value spans', () => {
    const s = 'upi://pay?pa=a.b@ybl&pn=SBI%20Refund&am=499.00&tn=KYC+refund';
    const p = parseUpi(s);
    expect(p).toMatchObject({ pa: 'a.b@ybl', pn: 'SBI Refund', am: '499.00', tn: 'KYC refund' });
    expect(s.slice(p.spans.am.start, p.spans.am.end)).toBe('499.00');
  });

  it('parses a bare VPA, rejects junk', () => {
    expect(parseUpi('Ramesh.Kumar@okaxis').pa).toBe('ramesh.kumar@okaxis');
    expect(parseUpi('hello')).toBeNull();
  });

  it('normal shop QR is clean', () => {
    expect(check(manifest.examples[0].payload).flags).toEqual([]);
  });

  it('suspicious refund QR: mismatch + prefilled + note bait', () => {
    const r = check(manifest.examples[1].payload);
    expect(r.type).toBe('upi');
    expect(ids(r)).toEqual(['upi_name_mismatch', 'upi_note_bait', 'upi_prefilled_amount']);
    expect(r.risk).toBe('high');
    expectValidPositions(r);
  });

  it('personal handle claiming to be a bank + random digits', () => {
    const r = check('upi://pay?pa=9876543210123@ybl&pn=SBI%20Refund%20Dept&am=4999&tn=KYC%20refund');
    expect(ids(r)).toEqual(['upi_name_mismatch', 'upi_note_bait', 'upi_prefilled_amount', 'upi_random_vpa']);
  });

  it('org-sounding name on a phone-number VPA', () => {
    const r = check('upi://pay?pa=9123456780@ybl&pn=Electricity%20Board%20Helpdesk');
    expect(ids(r)).toEqual(['upi_name_mismatch']);
  });

  it('genuine merchant handle and personal VPAs are clean', () => {
    expect(check('upi://pay?pa=merchant@sbi&pn=State%20Bank%20of%20India').flags).toEqual([]);
    expect(check('ramesh.kumar@okaxis').flags).toEqual([]);
    expect(check('9876543210@ybl').flags).toEqual([]); // 10 digits = phone-number VPA, normal
  });

  it('reported VPA with count and report-based scamType', () => {
    const r = check('refund.demo01@demo.invalid');
    const f = r.flags.find((x) => x.id === 'upi_reported');
    expect(f.detail).toMatch(/3 times/);
    expect(r.scamType).toBe('upi_refund');
    expect(r.similarReports).toHaveLength(3);
    expect(r.similarReports.every((s) => s.matchedOn === 'upiId')).toBe(true);
  });

  it('URL inside a QR goes to URL rules', () => {
    const r = check(manifest.examples[2].payload, { type: 'upi' });
    expect(r.type).toBe('url');
    expect(ids(r)).toContain('brand_impersonation');
  });
});

describe('phone', () => {
  it.each([
    ['98765 43210', '+919876543210'],
    ['098765-43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['+91-00000-10001', '+910000010001'],
    ['0092 301 2345678', '+923012345678'],
  ])('normalizes %s', (a, b) => expect(normalizePhone(a)).toBe(b));

  it('reported number: count, scamType = most common type', () => {
    const r = check('+91-00000-10001');
    expect(r.type).toBe('phone');
    expect(r.parsed.reportCount).toBe(6);
    expect(r.scamType).toBe('kyc'); // 3 kyc vs 2 electricity vs 1 upi-refund
    expect(ids(r)).toEqual(['phone_invalid', 'phone_reported']);
    expect(r.risk).toBe('high');
  });

  it('foreign scam code', () => expect(ids(check('+855 12 345 678'))).toEqual(['phone_foreign_code']));
  it('140-series telemarketing', () => expect(ids(check('1401234567'))).toEqual(['phone_telemarketing']));
  it('valid mobile is clean', () => expect(check('98765 43210').flags).toEqual([]));
  it('blocklist (any format)', () => {
    expect(ids(check('+919876543210', { blocklist: ['98765 43210'] }))).toEqual(['phone_blocked']);
  });
  it('invalid Indian format', () => expect(ids(check('+91 12345', { type: 'phone' }))).toEqual(['phone_invalid']));
});

describe('similar reports', () => {
  it('Jaccard text match lifts a weak message and sets scamType', () => {
    const r = check('Earn ₹5,000 daily by liking posts. Deposit ₹199 to unlock premium tasks.');
    expect(r.similarReports[0]).toMatchObject({ id: 'demo-rpt-004', matchedOn: 'text', similarity: 1 });
    expect(ids(r)).toContain('similar_report');
    expect(r.scamType).toBe('job_task');
    expect(r.risk).toBe('high'); // similar_report + advance_fee + task_bait
  });

  it('only returns > 0.3 and at most 3', () => {
    const s = findSimilarReports({ text: 'Your electricity bill is pending, connection will be cut tonight. Pay now.' });
    expect(s.length).toBeLessThanOrEqual(3);
    expect(s.every((x) => x.similarity > 0.3)).toBe(true);
    expect(s[0].scamType).toBe('electricity');
  });

  it('domain match is per hostname (shared parent domain does not match)', () => {
    expect(findSimilarReports({ domains: ['sbi-verify.example.invalid'] })[0]?.id).toBe('demo-rpt-001');
    expect(findSimilarReports({ domains: ['paytm-helpdesk.example.invalid'] })).toEqual([]);
  });

  it('accepts a live report list (messageText field too)', () => {
    const reports = [{ id: 'x', type: 'kyc', messageText: 'totally unique scam words here', upiId: null, phone: '9000000000' }];
    expect(check('9000000000', { reports }).parsed.reportCount).toBe(1);
    expect(findSimilarReports({ text: 'totally unique scam words' }, reports)[0].id).toBe('x');
  });

  it('benign text has no similar reports', () => {
    expect(check('Hi, are we still meeting for lunch tomorrow?').similarReports).toEqual([]);
  });
});

describe('QR decode', () => {
  it('round-trips a generated QR through jsQR', () => {
    const payload = manifest.examples[1].payload;
    const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
    const n = qr.modules.size, scale = 4, margin = 4, size = (n + margin * 2) * scale;
    const data = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (qr.modules.get(x, y))
          for (let dy = 0; dy < scale; dy++)
            for (let dx = 0; dx < scale; dx++) {
              const i = (((y + margin) * scale + dy) * size + (x + margin) * scale + dx) * 4;
              data[i] = data[i + 1] = data[i + 2] = 0;
            }
    const text = decodeQr({ data, width: size, height: size });
    expect(text).toBe(payload);
    expect(check(text).type).toBe('upi');
  });
});
