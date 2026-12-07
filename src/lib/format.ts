/**
 * Format an ISO timestamp deterministically in UTC.
 * `toLocaleString()` renders differently on the server (UTC) and in the
 * browser (local time), which causes a React hydration mismatch (#418) when
 * the audit log is server-rendered. This formatter produces the same string
 * in both environments.
 */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const value = date.toISOString();
  return `${value.slice(0, 10)} ${value.slice(11, 19)} UTC`;
}
