export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getInitials(name = "") {
  const cleaned = name.trim();
  if (!cleaned) return "U";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

const COVER_PALETTES = [
  "linear-gradient(145deg, #1e3a5f 0%, #2c5282 100%)",
  "linear-gradient(145deg, #2f5d50 0%, #3d7a69 100%)",
  "linear-gradient(145deg, #5c3d2e 0%, #8c5a3c 100%)",
  "linear-gradient(145deg, #3b3355 0%, #5c5082 100%)",
  "linear-gradient(145deg, #7c2d12 0%, #b45309 100%)",
  "linear-gradient(145deg, #1f4e5f 0%, #2f7a91 100%)",
];

export function getCoverGradient(seed = 0) {
  const index = Math.abs(Number(seed) || 0) % COVER_PALETTES.length;
  return COVER_PALETTES[index];
}
