export function formatCount(n: number): string {
  if (n >= 1_000_000) return trim((n / 1_000_000).toFixed(1)) + 'M';
  if (n >= 1_000) return trim((n / 1_000).toFixed(1)) + 'K';
  return String(n);
}

function trim(s: string): string {
  return s.endsWith('.0') ? s.slice(0, -2) : s;
}

/** Parse "12.4K", "1,2 Jt", "842", "1.4M" -> number */
export function parseCount(s: string): number {
  const t = s.trim().toLowerCase().replace(/\s/g, '').replace(/,/g, '.');
  if (!t) return 0;
  const m = t.match(/^([\d.]+)(k|m|jt|juta)?$/);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  if (Number.isNaN(n)) return 0;
  const suffix = m[2];
  if (suffix === 'k') return Math.round(n * 1_000);
  if (suffix === 'm') return Math.round(n * 1_000_000);
  if (suffix === 'jt' || suffix === 'juta') return Math.round(n * 1_000_000);
  return Math.round(n);
}

/** "21:14" -> "9:14 PM" */
export function to12h(hhmm: string): string {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return hhmm;
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${min} ${ap}`;
}
