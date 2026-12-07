import { createHmac } from 'crypto';
import { Handler } from '@netlify/functions';
import { firestore } from './shared/firestore';
import { initAdmin, secretMatches } from './shared/adminAuth';

/**
 * GET /api/leads-feed — the site's leads, read-only, for the calculator.
 *
 * The calculator (Dany Clean Pro app) is where Dany works every lead, so the
 * leads that land here — quote form, AI chat, phone agent, texts, Thumbtack —
 * are shown there too, next to the Facebook ones. This database stays the
 * place they are kept; this endpoint only reads.
 *
 * Closed unless a key exists (LEADS_FEED_KEY, or one derived from
 * TWILIO_AUTH_TOKEN), and then only for a request that sends the same value in the `x-leads-feed-key` header. It returns
 * customers' names and phone numbers, so it is never left open.
 *
 *   ?days=14   how far back (1 to 60, default 14)
 */
/**
 * The key: LEADS_FEED_KEY if set; otherwise derived from TWILIO_AUTH_TOKEN,
 * which the site and the calculator already share (same Twilio account). The
 * calculator derives the same value, so nothing has to be pasted by hand.
 */
function feedKey(): string {
  const explicit = (process.env.LEADS_FEED_KEY || '').trim();
  if (explicit) return explicit;
  const token = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  if (!token) return '';
  return createHmac('sha256', token).update('dany-leads-feed-v1').digest('hex');
}

const headers = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const json = (statusCode: number, body: unknown) => ({ statusCode, headers, body: JSON.stringify(body) });

const text = (v: unknown, max = 500): string => {
  if (v === null || v === undefined) return '';
  return String(v).trim().slice(0, max);
};

function toIso(v: any): string {
  if (!v) return '';
  if (typeof v.toDate === 'function') return v.toDate().toISOString();
  if (typeof v === 'object' && typeof v._seconds === 'number') return new Date(v._seconds * 1000).toISOString();
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'method not allowed' });

  const expected = feedKey();
  if (!expected) return json(503, { error: 'feed not configured' });
  const given = String(event.headers['x-leads-feed-key'] || event.headers['X-Leads-Feed-Key'] || '').trim();
  if (!secretMatches(given, expected)) return json(401, { error: 'unauthorized' });

  if (!initAdmin()) return json(503, { error: 'database not configured' });

  const daysRaw = Number(event.queryStringParameters?.days || 14);
  const days = Number.isFinite(daysRaw) ? Math.min(60, Math.max(1, Math.round(daysRaw))) : 14;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const snap = await firestore()
      .collection('leads')
      .where('createdAt', '>=', since)
      .orderBy('createdAt', 'desc')
      .limit(200)
      .get();

    const leads = snap.docs.map((doc) => {
      const d: any = doc.data() || {};
      const thread = Array.isArray(d.sms_thread) ? d.sms_thread : [];
      const lastText = [...thread].reverse().find((t: any) => t && t.sender === 'client');
      return {
        id: doc.id,
        name: text(d.name || d.customer_name, 120),
        phone: text(d.phone || d.customer_phone, 40),
        email: text(d.email, 160),
        city: text(d.city, 80),
        zip: text(d.zip_code || d.zip, 12),
        address: text(d.address, 200),
        service: text(d.service_type || d.service_requested, 120),
        bedrooms: text(d.bedrooms, 10),
        bathrooms: text(d.bathrooms, 10),
        message: text(d.message || d.customer_message || lastText?.message, 1000),
        source: text(d.source, 60),
        channel: text(d.attribution_channel, 60),
        status: text(d.status || d.lead_status, 40),
        createdAt: toIso(d.createdAt || d.created_at),
        updatedAt: toIso(d.updatedAt || d.updated_at),
      };
    });

    return json(200, { days, count: leads.length, leads });
  } catch (err: any) {
    console.error('[leads-feed] read failed:', err?.message || err);
    return json(500, { error: 'read failed' });
  }
};
