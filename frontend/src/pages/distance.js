export function formatMissDistance(kilometres) {
  if (kilometres == null || String(kilometres).trim() === "") return "—";
  const km = Number(kilometres);
  if (!Number.isFinite(km) || km < 0) return "—";
  if (km >= 1_000_000) return (km / 1_000_000).toFixed(2) + " M km";
  return Math.round(km).toLocaleString("en-US") + " km";
}
