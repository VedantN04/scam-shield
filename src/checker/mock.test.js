import { describe, it, expect } from 'vitest';
import { checkInput, checkInputSync, detectType, SAMPLE_INPUTS } from './mock.js';

describe('mock checker', () => {
  it('detects input types', () => {
    expect(detectType(SAMPLE_INPUTS.text)).toBe('text');
    expect(detectType(SAMPLE_INPUTS.url)).toBe('url');
    expect(detectType(SAMPLE_INPUTS.upi)).toBe('upi');
    expect(detectType('scammer123@okaxis')).toBe('upi');
    expect(detectType(SAMPLE_INPUTS.phone)).toBe('phone');
    expect(detectType('98765 43210')).toBe('phone');
  });

  for (const [type, input] of Object.entries(SAMPLE_INPUTS)) {
    it(`returns a valid ${type} result`, () => {
      const r = checkInputSync(input);
      expect(r.type).toBe(type);
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      expect(r.risk).toBe(r.score > 60 ? 'high' : r.score >= 30 ? 'medium' : 'low');
      expect(r.flags.length).toBeGreaterThan(0);
      expect(r.similarReports.length).toBeLessThanOrEqual(3);
      for (const f of r.flags) {
        expect(f).toMatchObject({ id: expect.any(String), label: expect.any(String), explanation: expect.any(String) });
        for (const m of f.matches) expect(input.slice(m.start, m.end)).toBe(m.text);
      }
    });
  }

  it('highlights real positions in arbitrary text', () => {
    const msg = 'Your electricity will be disconnected tonight. Call now and share OTP.';
    const r = checkInputSync(msg, { type: 'text' });
    const otp = r.highlights.find((m) => m.text === 'OTP');
    expect(otp).toBeDefined();
    expect(msg.slice(otp.start, otp.end)).toBe('OTP');
  });

  it('benign text is low risk', () => {
    const r = checkInputSync('Hi, are we still meeting for lunch?', { type: 'text' });
    expect(r.risk).toBe('low');
    expect(r.flags).toEqual([]);
  });

  it('async version resolves', async () => {
    const r = await checkInput(SAMPLE_INPUTS.phone);
    expect(r.parsed.normalized).toBe('+923012345678');
  });
});
