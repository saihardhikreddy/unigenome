// A bare "YYYY-MM-DD" (mfg and expiry dates) is a calendar date, but new Date() reads it as UTC
// midnight, so a browser west of UTC showed it a day early ("expires 7 Dec" for 2026-12-08).
// Format those in UTC so the date shown is the date stored; timestamps stay in local time.
const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const fmtDate = (ts: number | string) =>
  new Date(ts).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
    ...(typeof ts === "string" && CALENDAR_DATE.test(ts) ? { timeZone: "UTC" } : {}),
  });
export const fmtDateTime = (ts: number | string) =>
  new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export function fmtHours(h: number) {
  // A negative duration (a receipt stamped before its dispatch, from a scanner whose clock is
  // behind) used to show as "-12 min"; there is no transit time to report from that.
  if (!Number.isFinite(h) || h < 0) return "unknown";
  // Round first, then choose the unit: 0.999 h rounded to minutes was "60 min" rather than
  // "1.0 h", and 47.6 h rounded to whole hours was "48 h" rather than "2.0 days".
  if (Math.round(h * 60) < 60) return `${Math.round(h * 60)} min`;
  if (Math.round(h) < 48) return `${h.toFixed(h < 10 ? 1 : 0)} h`;
  return `${(h / 24).toFixed(1)} days`;
}
export const short = (s: string, n = 10) => (s.length > n * 2 ? s.slice(0, n) + "…" + s.slice(-6) : s);

export const EVENT_LABEL: Record<string, string> = {
  MANUFACTURED: "Manufactured",
  PACKED: "Packed",
  DISPATCHED: "Dispatched",
  RECEIVED: "Received",
  STORED: "Stored",
  CONDITION: "Condition check",
  UNPACKED: "Unpacked",
  SPOT_CHECK: "Spot check",
  SOLD: "Sold",
};

export const ROLE_LABEL: Record<string, string> = {
  regulator: "Regulator",
  manufacturer: "Manufacturer",
  qa: "Quality approver",
  warehouse: "Warehouse",
  retailer: "Retailer",
};
