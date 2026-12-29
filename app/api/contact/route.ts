import { Resend } from 'resend';
import { CONTACT_LIMITS } from '@/src/lib/contact';

const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

// Best effort only: each server instance keeps its own counts and loses them on restart.
const recentRequests = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [key, times] of recentRequests) {
    if (times[times.length - 1] <= cutoff) recentRequests.delete(key);
  }

  const times = (recentRequests.get(ip) ?? []).filter((time) => time > cutoff);
  if (times.length >= RATE_LIMIT) return true;

  recentRequests.set(ip, [...times, Date.now()]);
  return false;
}

function fail(error: string, status: number) {
  return Response.json({ success: false, error }, { status });
}

function readField(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (typeof parsed !== 'object' || parsed === null) return fail('Invalid request', 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return fail('Invalid request', 400);
  }

  // Hidden field that people never see. Rejected openly, so a browser that
  // autofills it shows an error instead of silently losing a real message.
  if (readField(body.website)) return fail('Invalid request', 400);

  // Line breaks are collapsed because the name is used in the email subject.
  const name = readField(body.name).replace(/\s+/g, ' ');
  const email = readField(body.email);
  const message = readField(body.message);

  if (!name || !email || !message) return fail('Missing fields', 400);
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    message.length > CONTACT_LIMITS.message
  ) {
    return fail('Message is too long', 400);
  }
  if (!EMAIL_PATTERN.test(email)) return fail('Invalid email address', 400);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) return fail('Too many messages', 429);

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    // Resend returns API failures as `error` instead of throwing them.
    const { error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: 'boluwatifejoshua4@gmail.com',
      subject: `New Portfolio Message from ${name}`,
      replyTo: email,
      // Plain text, so nothing a visitor types can become HTML in the inbox.
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    if (error) {
      console.error('[contact route] Resend rejected the email:', error);
      return fail('Failed to send', 502);
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error('[contact route]', error);
    return fail('Failed to send', 500);
  }
}
