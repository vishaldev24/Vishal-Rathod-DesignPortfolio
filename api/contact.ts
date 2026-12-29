import type { IncomingMessage, ServerResponse } from 'node:http';

export interface VercelRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[]>;
}

export interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
}

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_TOPIC_LENGTH = 120;
const MAX_MESSAGE_LENGTH = 5000;
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function parseBody(rawBody: unknown): Record<string, unknown> | null {
  if (typeof rawBody === 'string') {
    if (!rawBody.trim()) return {};
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      return null;
    } catch {
      return null;
    }
  }

  if (rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return rawBody as Record<string, unknown>;
  }

  return null;
}

export function validateContactPayload(body: Record<string, unknown>): {
  name: string;
  email: string;
  topic: string;
  message: string;
  fieldErrors: ContactFieldErrors;
  error?: string;
} {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const topic =
    typeof body.topic === 'string' ? body.topic.trim().slice(0, MAX_TOPIC_LENGTH) : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  const fieldErrors: ContactFieldErrors = {};

  if (!name) {
    fieldErrors.name = 'Please enter your name.';
  } else if (name.length > MAX_NAME_LENGTH) {
    fieldErrors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!email) {
    fieldErrors.email = 'Please enter your email address.';
  } else if (email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    fieldErrors.message = 'Please enter a message.';
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    fieldErrors.message = `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }

  const firstError = fieldErrors.name ?? fieldErrors.email ?? fieldErrors.message;
  return { name, email, topic, message, fieldErrors, error: firstError };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = parseBody(req.body);
  if (!body) {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }

  // Honeypot spam trap: silently drop automated bot submissions.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true });
  }

  const { name, email, topic, message, fieldErrors, error } = validateContactPayload(body);
  if (error) {
    return res.status(400).json({ error, fieldErrors });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  if (!apiKey || !toEmail) {
    console.error('[api/contact] Missing RESEND_API_KEY or CONTACT_TO_EMAIL environment variable.');
    return res.status(500).json({
      error: 'Contact delivery is not configured right now. Please use the direct email option below.',
    });
  }

  const safeSubjectName = stripHeaderBreaks(name);
  const safeSubjectTopic = stripHeaderBreaks(topic);
  const safeReplyTo = stripHeaderBreaks(email);
  const subject = safeSubjectTopic
    ? `[Portfolio] ${safeSubjectTopic} — ${safeSubjectName}`
    : `Portfolio inquiry from ${safeSubjectName}`;

  const textBody = [
    'New portfolio inquiry',
    '=====================',
    `Name: ${name}`,
    `Email: ${email}`,
    ...(topic ? [`Topic: ${topic}`] : []),
    '',
    'Message:',
    message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #0f172a;">
      <h2 style="margin: 0 0 16px;">New Portfolio Inquiry</h2>
      <p style="margin: 0 0 8px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin: 0 0 8px;"><strong>Email:</strong> <a href="mailto:${escapeHtml(safeReplyTo)}">${escapeHtml(email)}</a></p>
      ${topic ? `<p style="margin: 0 0 16px;"><strong>Topic:</strong> ${escapeHtml(topic)}</p>` : ''}
      <div style="padding: 16px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; white-space: pre-wrap;">${escapeHtml(message)}</div>
    </div>
  `.trim();

  try {
    const providerResponse = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: safeReplyTo,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!providerResponse.ok) {
      const details = await providerResponse.text().catch(() => '');
      console.error(
        `[api/contact] Email provider error (${providerResponse.status}):`,
        details
      );
      return res.status(502).json({
        error: 'Unable to deliver your message right now. Please try again or email directly.',
      });
    }

    return res.status(200).json({ ok: true, message: 'Message delivered.' });
  } catch (err) {
    console.error('[api/contact] Email delivery request failed:', err);
    return res.status(502).json({
      error: 'Unable to reach the email service right now. Please try again or email directly.',
    });
  }
}
