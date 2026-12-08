import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// Weekly Google Analytics 4 pull for eventwise.com.
// Runs on a Base44 schedule (Monday morning) and stores the previous full week (Mon–Sun)
// plus the week before as a Ga4WeeklySnapshot record. The Monday "Website weekly report"
// Claude task reads that record and adds a GA4 section to the Slack post.
//
// Secrets: GA4_SERVICE_ACCOUNT_JSON (the service account key file, pasted whole) and GA4_PROPERTY_ID (numbers only).
// Optional body: { "weekStart": "YYYY-MM-DD" } to (re)pull a specific week.

const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

function b64url(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({ iss: sa.client_email, scope: SCOPE, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claim}`));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${header}.${claim}.${b64url(sig)}`,
    signal: AbortSignal.timeout(15000),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Google sign-in failed: ${json.error_description || json.error || res.status}`);
  return json.access_token;
}

async function runReport(token, propertyId, range, { dimensions = [], metrics, limit = 10, orderBy }) {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dateRanges: [range],
      dimensions: dimensions.map(name => ({ name })),
      metrics: metrics.map(name => ({ name })),
      limit,
      ...(orderBy ? { orderBys: [{ metric: { metricName: orderBy }, desc: true }] } : {}),
    }),
    signal: AbortSignal.timeout(20000),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`GA4 report failed (${res.status}): ${json.error?.message || 'unknown error'}`);
  const mNames = (json.metricHeaders || []).map(m => m.name);
  const dNames = (json.dimensionHeaders || []).map(d => d.name);
  return (json.rows || []).map(r => {
    const row = {};
    dNames.forEach((n, i) => { row[n] = r.dimensionValues[i].value; });
    mNames.forEach((n, i) => { row[n] = Number(r.metricValues[i].value); });
    return row;
  });
}

async function weekReport(token, propertyId, range) {
  const [totals, channels, sources, pages, landingPages, countries, events] = await Promise.all([
    runReport(token, propertyId, range, { metrics: ['activeUsers', 'newUsers', 'sessions', 'engagedSessions', 'engagementRate', 'averageSessionDuration', 'screenPageViews', 'keyEvents'], limit: 1 }),
    runReport(token, propertyId, range, { dimensions: ['sessionDefaultChannelGroup'], metrics: ['sessions', 'activeUsers', 'engagedSessions', 'keyEvents'], orderBy: 'sessions' }),
    runReport(token, propertyId, range, { dimensions: ['sessionSourceMedium'], metrics: ['sessions', 'activeUsers'], orderBy: 'sessions' }),
    runReport(token, propertyId, range, { dimensions: ['pagePath'], metrics: ['screenPageViews', 'activeUsers'], orderBy: 'screenPageViews', limit: 15 }),
    runReport(token, propertyId, range, { dimensions: ['landingPage'], metrics: ['sessions', 'engagementRate'], orderBy: 'sessions' }),
    runReport(token, propertyId, range, { dimensions: ['country'], metrics: ['activeUsers'], orderBy: 'activeUsers', limit: 8 }),
    runReport(token, propertyId, range, { dimensions: ['eventName'], metrics: ['eventCount', 'keyEvents'], orderBy: 'eventCount', limit: 20 }),
  ]);
  return { range, totals: totals[0] || {}, channels, sources, pages, landingPages, countries, events };
}

const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

function previousWeek(weekStartParam) {
  if (weekStartParam) {
    const start = new Date(`${weekStartParam}T00:00:00Z`);
    return { start, end: addDays(start, 6) };
  }
  const today = new Date();
  const day = today.getUTCDay(); // 0 Sun .. 6 Sat
  const thisMonday = addDays(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())), -((day + 6) % 7));
  const start = addDays(thisMonday, -7);
  return { start, end: addDays(start, 6) };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { start, end } = previousWeek(body?.weekStart);
    const weekStart = fmt(start);

    const saveSnapshot = async (fields) => {
      const existing = await base44.asServiceRole.entities.Ga4WeeklySnapshot.filter({ weekStart });
      const record = { weekStart, weekEnd: fmt(end), fetchedAt: new Date().toISOString(), ...fields };
      if (existing.length) return base44.asServiceRole.entities.Ga4WeeklySnapshot.update(existing[0].id, record);
      return base44.asServiceRole.entities.Ga4WeeklySnapshot.create(record);
    };

    const rawKey = secrets.get('GA4_SERVICE_ACCOUNT_JSON');
    const propertyId = (secrets.get('GA4_PROPERTY_ID') || '').replace(/\D/g, '');
    if (!rawKey || !propertyId) {
      await saveSnapshot({ status: 'error', error: 'GA4 not connected: add the GA4_SERVICE_ACCOUNT_JSON and GA4_PROPERTY_ID secrets', data: '' });
      return Response.json({ error: 'GA4 not connected' }, { status: 503 });
    }

    try {
      const sa = JSON.parse(rawKey);
      const token = await accessToken(sa);
      const thisWeek = await weekReport(token, propertyId, { startDate: weekStart, endDate: fmt(end) });
      const lastWeek = await weekReport(token, propertyId, { startDate: fmt(addDays(start, -7)), endDate: fmt(addDays(start, -1)) });
      const saved = await saveSnapshot({ status: 'ok', error: '', data: JSON.stringify({ thisWeek, lastWeek }) });
      return Response.json({ ok: true, weekStart, id: saved?.id, totals: thisWeek.totals });
    } catch (e) {
      await saveSnapshot({ status: 'error', error: e.message, data: '' });
      return Response.json({ error: e.message }, { status: 502 });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
