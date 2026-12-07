/**
 * Clients come live from Attio (Client Tracker + Customer Success lists) through
 * the attioClients backend function. Nothing is copied into the hub, so there is
 * nothing to sync: every load reads Attio as it is now.
 *
 * A short in-memory cache (2 minutes) stops every dropdown on a page calling Attio.
 */
import { base44 } from '@/api/base44Client';

const TTL_MS = 2 * 60 * 1000;
let _cache = null;
let _cachedAt = 0;
let _inflight = null;

export async function loadAttioOverview({ force = false } = {}) {
  if (!force && _cache && Date.now() - _cachedAt < TTL_MS) return _cache;
  if (_inflight) return _inflight;
  _inflight = base44.functions.invoke('attioClients', {})
    .then(res => {
      _cache = res.data;
      _cachedAt = Date.now();
      return _cache;
    })
    .finally(() => { _inflight = null; });
  return _inflight;
}

/** Client list for dropdowns: [{ id, name }], sorted by name. Never throws. */
export async function loadAttioClients() {
  try {
    const data = await loadAttioOverview();
    return (data?.clients || [])
      .filter(c => c.isClient)
      .map(c => ({ id: c.id, name: c.name, owner: c.ownerName }));
  } catch {
    return [];
  }
}
