import { beforeEach, describe, expect, it, vi } from 'vitest';

const send = vi.hoisted(() => vi.fn());
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

const valid = { name: 'Ada', email: 'ada@example.com', message: 'Hello', website: '' };

let POST: typeof import('./route').POST;

function post(body: unknown, ip = '10.0.0.1') {
  return POST(
    new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'x-forwarded-for': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
}

beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  send.mockReset().mockResolvedValue({ data: { id: '1' }, error: null });
  // A fresh module gives each test an empty rate limit.
  vi.resetModules();
  ({ POST } = await import('./route'));
});

describe('POST /api/contact', () => {
  it('sends a valid message as plain text', async () => {
    const res = await post({ ...valid, message: '<a href="x">hi</a>' });
    expect(res.status).toBe(200);
    expect(send.mock.calls[0][0]).toMatchObject({ replyTo: valid.email });
    expect(send.mock.calls[0][0]).not.toHaveProperty('html');
  });

  it('reports failure when Resend returns an error', async () => {
    send.mockResolvedValue({ data: null, error: { message: 'rejected' } });
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ success: false });
  });

  it('reports failure when sending throws', async () => {
    send.mockRejectedValue(new Error('offline'));
    expect((await post(valid)).status).toBe(500);
  });

  it('keeps line breaks out of the subject', async () => {
    await post({ ...valid, name: 'Ada\r\nBcc: x' });
    expect(send.mock.calls[0][0].subject).not.toMatch(/[\r\n]/);
  });

  it.each([
    ['bad JSON', 'x'],
    ['null', 'null'],
    ['missing fields', {}],
    ['non-string field', { ...valid, name: { a: 1 } }],
    ['invalid email', { ...valid, email: 'nope' }],
    ['message too long', { ...valid, message: 'x'.repeat(5001) }],
    ['filled spam trap', { ...valid, website: 'spam' }],
  ])('rejects %s', async (_label, body) => {
    expect((await post(body)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('limits repeat messages per visitor', async () => {
    for (let i = 0; i < 5; i++) expect((await post(valid)).status).toBe(200);
    expect((await post(valid)).status).toBe(429);
    expect((await post(valid, '10.0.0.2')).status).toBe(200);
  });
});
