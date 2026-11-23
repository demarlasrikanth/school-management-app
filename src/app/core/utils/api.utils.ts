
export function errMsg(err: any, fallback = 'Something went wrong. Please try again.'): string {
  const d = err?.error?.detail ?? err?.error?.message;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) return d.map((x: { msg: string }) => x.msg).join(', ');
  if (err?.status === 0) return 'Cannot reach the server. Check your connection.';
  return err?.message && !err?.status ? err.message : fallback;
}