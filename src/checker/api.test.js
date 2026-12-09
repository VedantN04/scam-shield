import { describe, it, expect } from 'vitest';
import * as real from './index.js';
import * as mock from './mock.js';
import { segmentText } from './segments.js';

describe('exports: index.js and mock.js expose the same API', () => {
  for (const [name, mod] of [['index', real], ['mock', mock]]) {
    it(name, async () => {
      for (const fn of ['analyze', 'analyzeSync', 'checkInput', 'checkInputSync', 'segmentText', 'detectType']) {
        expect(typeof mod[fn], `${name}.${fn}`).toBe('function');
      }
      expect(mod.default).toBe(mod.analyze);
      expect(mod.checkInput).toBe(mod.analyze);
      const p = mod.analyze('+92 301 2345678', { reports: [], blocked: [] });
      expect(p).toBeInstanceOf(Promise);
      const r = await p;
      for (const k of ['type', 'input', 'score', 'risk', 'scamType', 'flags', 'highlights', 'similarReports', 'parsed']) {
        expect(r, `${name} result.${k}`).toHaveProperty(k);
      }
    });
  }
});

describe('segmentText', () => {
  it('splits plain / highlighted and re-joins to the input', () => {
    const input = 'share OTP now';
    const segs = segmentText(input, [{ start: 6, end: 9, flagIds: ['otp_request'] }]);
    expect(segs).toEqual([{ text: 'share ' }, { text: 'OTP', flagIds: ['otp_request'] }, { text: ' now' }]);
  });

  it('handles unsorted, overlapping, nested and out-of-range spans', () => {
    const input = 'abcdefghij';
    const segs = segmentText(input, [
      { start: 6, end: 20, flagIds: ['c'] },
      { start: 0, end: 4, flagIds: ['a'] },
      { start: 2, end: 5, flagIds: ['b'] },
      { start: 1, end: 3, flagIds: ['d'] }, // nested in 'a'
    ]);
    expect(segs.map((s) => s.text).join('')).toBe(input);
    expect(segs).toEqual([
      { text: 'abcd', flagIds: ['a', 'd'] },
      { text: 'e', flagIds: ['b'] },
      { text: 'f' },
      { text: 'ghij', flagIds: ['c'] },
    ]);
  });

  it('empty / no highlights', () => {
    expect(segmentText('', [])).toEqual([]);
    expect(segmentText('hello')).toEqual([{ text: 'hello' }]);
  });

  it('works on real results (Hindi + links)', () => {
    for (const input of [
      'Dear customer, your SBI account will be BLOCKED today. Share the OTP at http://sbi-kyc.xyz/v now.',
      'आपका खाता ब्लॉक हो जाएगा। ओटीपी हमें बताएं।',
    ]) {
      const r = real.analyzeSync(input);
      const segs = segmentText(r.input, r.highlights);
      expect(segs.map((s) => s.text).join('')).toBe(input);
      expect(segs.some((s) => s.flagIds?.length)).toBe(true);
    }
  });
});

describe('store.js data shapes', () => {
  // shared Report object from src/store.js getReports()
  const reports = [
    { id: 'u1', upiId: 'fraud.x@ybl', phone: '+91 91234 56780', url: 'https://hdfc-rewards.top/claim', messageText: 'Your HDFC reward points expire today, claim now', scamType: 'reward', createdAt: '2026-12-09T10:00:00Z' },
    { id: 'u2', upiId: null, phone: '9123456780', url: null, messageText: 'Electricity will be cut tonight', scamType: 'electricity', createdAt: '2026-12-09T11:00:00Z' },
    { id: 'u3', upiId: null, phone: '09123456780', url: null, messageText: 'Pay bill now', scamType: 'electricity', createdAt: '2026-12-09T12:00:00Z' },
  ];

  it('phone: counts across formats, scamType from scamType field', () => {
    const r = real.analyzeSync('91234 56780', { reports });
    expect(r.parsed.reportCount).toBe(3);
    expect(r.scamType).toBe('electricity');
  });

  it('upi: reported via upiId', () => {
    const r = real.analyzeSync('fraud.x@ybl', { reports });
    expect(r.flags.map((f) => f.id)).toContain('upi_reported');
    expect(r.scamType).toBe('reward');
  });

  it('url: matches the report url field by hostname', () => {
    const r = real.analyzeSync('https://hdfc-rewards.top/other-path', { reports });
    expect(r.similarReports[0]).toMatchObject({ id: 'u1', matchedOn: 'domain', scamType: 'reward' });
  });

  it('text: Jaccard on messageText', () => {
    const r = real.analyzeSync('Your HDFC reward points expire today, claim now!', { reports });
    expect(r.similarReports[0]).toMatchObject({ id: 'u1', matchedOn: 'text' });
  });

  it('reports: [] means no reports (no seed fallback); omitted means seed data', () => {
    expect(real.analyzeSync('+91-00000-10001', { reports: [] }).parsed.reportCount).toBe(0);
    expect(real.analyzeSync('+91-00000-10001').parsed.reportCount).toBe(6);
  });

  it('blocked: strings or objects, any format; blocklist alias still works', () => {
    const ids = (o) => real.analyzeSync('+919876543210', o).flags.map((f) => f.id);
    expect(ids({ blocked: ['98765 43210'] })).toContain('phone_blocked');
    expect(ids({ blocked: [{ phone: '098765-43210', addedAt: 1 }] })).toContain('phone_blocked');
    expect(ids({ blocklist: ['9876543210'] })).toContain('phone_blocked');
    expect(ids({ blocked: [] })).not.toContain('phone_blocked');
  });

  it('tolerates null/undefined input', () => {
    expect(real.analyzeSync(undefined).score).toBe(0);
    expect(real.analyzeSync(null, { reports: null, blocked: null }).risk).toBe('low');
  });
});
