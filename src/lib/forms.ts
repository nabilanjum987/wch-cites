// ── Direct browser-to-Supabase form inserts (static conversion) ────────
// Locked decision (20 Dec 2026): no server function. RLS verified in
// migrations: suggestions (0015), event_submissions (0003),
// news_subscriptions (0004) and pending_events are INSERT-only for
// anon — no select/update/delete policy exists, so submissions can
// never be read back through the public key.
//
// The public URL + anon key come from build env
// (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY). When
// they are not configured the form reports 'not_active' exactly as
// the old API routes did — nothing is stored, nothing is faked.
//
// Honest trade-off vs the old routes: server rate-limiting by IP is
// gone (impossible client-side). Honeypot + time-trap + validation
// move into the form components; RLS + DB constraints are the guard.

export type FormInsertResult =
  | { ok: true; code?: never }
  | { ok: false; code: 'not_active' | 'upstream' };

export async function insertFormRow(
  table: 'suggestions' | 'event_submissions' | 'news_subscriptions' | 'pending_events',
  row: Record<string, unknown>,
  opts: { mergeDuplicates?: boolean } = {},
): Promise<FormInsertResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return { ok: false, code: 'not_active' };
  try {
    const res = await fetch(`${url}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: anon,
        Authorization: `Bearer ${anon}`,
        'Content-Type': 'application/json',
        Prefer: opts.mergeDuplicates
          ? 'return=minimal,resolution=merge-duplicates'
          : 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    if (res.status === 404) return { ok: false, code: 'not_active' };
    return { ok: false, code: 'upstream' };
  } catch {
    return { ok: false, code: 'upstream' };
  }
}

/** Same sanitiser the old API routes applied, now client-side. */
export const cleanFormValue = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/<[^>]*>/g, '').trim().slice(0, max) : '';

/** Honeypot + time-trap: true means silently fake success, store nothing. */
export function isBotTrap(honeypot: string, startedAt: number): boolean {
  if (cleanFormValue(honeypot, 200)) return true;
  if (typeof startedAt === 'number' && startedAt > 0 && Date.now() - startedAt < 2500) return true;
  return false;
}
