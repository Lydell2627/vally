
import { createClient } from 'next-sanity';
import { NextResponse } from 'next/server';
import { projectId, dataset, apiVersion } from '../../../lib/sanity';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

async function sendSubmissionNotification(type: string, data: any) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.NOTIFICATION_EMAIL;
  if (!apiKey || !toEmail) return false;

  try {
    const { Resend } = await import('resend');
    const resend = new Resend(apiKey);

    const titles: Record<string, string> = {
      place: 'New dream spot 💌',
      signature: 'Terms & Conditions signed ✍️',
      proposal: 'Her answer 💍',
    };

    const rows = Object.entries(data || {})
      .map(([key, value]) => `<p style="margin:6px 0;"><strong>${escapeHtml(key)}</strong>: ${escapeHtml(String(value))}</p>`)
      .join('');

    await resend.emails.send({
      from: 'Vally <onboarding@resend.dev>',
      to: toEmail,
      subject: titles[type] || `New submission (${type})`,
      html: `
        <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px;">
          <h2 style="color:#ce1215; text-transform:uppercase; letter-spacing:2px;">${titles[type] || type}</h2>
          ${rows || '<p>No details attached.</p>'}
          <p style="font-size:12px; color:#999; margin-top:24px;">
            Sent from Vally at ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error('Failed to email submission:', error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    const token = process.env.SANITY_API_TOKEN;
    let persisted = false;

    // Write to Sanity when possible, but never block the notification on it.
    if (token) {
      try {
        const client = createClient({
          projectId,
          dataset,
          apiVersion,
          token,
          useCdn: false,
        });

        const normalized = {
          ...(data || {}),
          response:
            type === 'signature'
              ? data?.name ?? data?.response
              : type === 'proposal'
                ? data?.answer ?? data?.response
                : data?.response,
        };

        await client.create({
          _type: 'submission',
          category: type,
          ...normalized,
          submittedAt: new Date().toISOString(),
        });

        persisted = true;
      } catch (error) {
        console.warn('Sanity save failed, falling back to email:', error);
      }
    }

    const emailed = await sendSubmissionNotification(type, data);

    if (!persisted && !emailed) {
      return NextResponse.json({ error: 'Could not save or send this submission' }, { status: 500 });
    }

    return NextResponse.json({ success: true, persisted, emailed });
  } catch (error) {
    console.error('Submission error:', error);
    return NextResponse.json({ error: 'Failed to save entry' }, { status: 500 });
  }
}
