import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// Live, read-only view of Eventwise clients in Attio.
// Reads the Client Tracker and Customer Success lists plus the company names on every call,
// so the hub never stores a copy and never needs syncing.

const ATTIO = 'https://api.attio.com/v2';
const TRACKER_LIST = 'client_tracker';
const CS_LIST = 'customer_success';
const NOT_CLIENT_STAGES = ['Prospect', 'Lost'];

async function attio(key, path, init = {}) {
  const res = await fetch(`${ATTIO}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const err = new Error(`Attio ${res.status} on ${path}: ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

const first = (vals) => (Array.isArray(vals) && vals.length ? vals[0] : null);
const statusTitle = (vals) => first(vals)?.status?.title ?? null;
const optionTitle = (vals) => first(vals)?.option?.title ?? null;
const plain = (vals) => first(vals)?.value ?? null;
const actorId = (vals) => first(vals)?.referenced_actor_id ?? null;

async function listEntries(key, list) {
  const out = [];
  let offset = 0;
  while (true) {
    const page = await attio(key, `/lists/${list}/entries/query`, {
      method: 'POST',
      body: JSON.stringify({ limit: 500, offset }),
    });
    const data = page?.data || [];
    out.push(...data);
    if (data.length < 500) break;
    offset += 500;
  }
  return out;
}

async function companiesById(key, ids) {
  const map = {};
  if (!ids.length) return map;
  try {
    const page = await attio(key, '/objects/companies/records/query', {
      method: 'POST',
      body: JSON.stringify({ filter: { record_id: { $in: ids } }, limit: 500 }),
    });
    for (const r of page?.data || []) map[r.id.record_id] = r;
  } catch (e) { console.log('companies bulk query failed', e.message); }
  // Fetch any company the bulk query missed, one call each, six at a time
  const missing = ids.filter(id => !map[id]);
  for (let i = 0; i < missing.length; i += 6) {
    const batch = missing.slice(i, i + 6);
    const results = await Promise.allSettled(batch.map(id => attio(key, `/objects/companies/records/${id}`)));
    results.forEach(r => {
      if (r.status === 'fulfilled' && r.value?.data) map[r.value.data.id.record_id] = r.value.data;
      else if (r.status === 'rejected') console.log('company fetch failed', r.reason?.message);
    });
  }
  return map;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const key = secrets.get('ATTIO_API_KEY');
    if (!key) return Response.json({ error: 'Attio not connected: add the ATTIO_API_KEY secret' }, { status: 503 });

    const [self, members, tracker, cs] = await Promise.all([
      attio(key, '/self').catch(() => null),
      attio(key, '/workspace_members').catch((e) => ({ data: [], error: e.message })),
      listEntries(key, TRACKER_LIST),
      listEntries(key, CS_LIST).catch(() => []),
    ]);

    const slug = self?.workspace_slug || null;
    const memberName = {};
    for (const m of members?.data || []) {
      memberName[m.id?.workspace_member_id] = [m.first_name, m.last_name].filter(Boolean).join(' ') || m.email_address;
    }

    const byCompany = {};
    const row = (id) => (byCompany[id] ||= { id });

    for (const e of tracker) {
      const v = e.entry_values || {};
      const r = row(e.parent_record_id);
      r.inTracker = true;
      r.stage = statusTitle(v.stage);
      r.renewalDate = plain(v.renewal_date);
      r.lastContact = plain(v.last_contact);
      r.nextStep = plain(v.next_step);
      r.lastEmailSummary = plain(v.last_email_summary);
      r.ownerName = memberName[actorId(v.owner)] || null;
    }
    for (const e of cs) {
      const v = e.entry_values || {};
      const r = row(e.parent_record_id);
      r.csStage = statusTitle(v.stage);
      r.onboardingStage = statusTitle(v.onboarding_stage);
      r.health = optionTitle(v.health);
      r.csNotes = plain(v.notes);
      r.csmName = memberName[actorId(v.primary_csm)] || null;
    }

    const companies = await companiesById(key, Object.keys(byCompany));

    const clients = Object.values(byCompany).map((r) => {
      const co = companies[r.id];
      const vals = co?.values || {};
      const companyStatus = optionTitle(vals.status);
      const isClient = r.inTracker
        ? !NOT_CLIENT_STAGES.includes(r.stage) && companyStatus !== 'Churned'
        : !!r.csStage && r.csStage !== 'Churned' && companyStatus !== 'Churned';
      return {
        ...r,
        name: plain(vals.name) || 'Unnamed company',
        domain: first(vals.domains)?.domain || null,
        companyStatus,
        isClient,
        ownerName: r.ownerName || r.csmName || null,
        attioUrl: slug ? `https://app.attio.com/${slug}/company/${r.id}/overview` : null,
      };
    }).sort((a, b) => a.name.localeCompare(b.name));

    const warnings = [];
    if (members?.error) warnings.push(`Owners: ${members.error}`);
    if (Object.keys(companies).length < Object.keys(byCompany).length) warnings.push(`Company names: found ${Object.keys(companies).length} of ${Object.keys(byCompany).length}`);
    if (warnings.length) console.log('attioClients warnings', warnings);

    return Response.json({ fetchedAt: new Date().toISOString(), clients, warnings });
  } catch (error) {
    const status = error?.status === 401 || error?.status === 403 ? 502 : 500;
    return Response.json({ error: error.message }, { status });
  }
}
