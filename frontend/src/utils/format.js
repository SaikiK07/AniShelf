export function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function timeAgo(value) {
  if (!value) return "just now";
  const date = new Date(value);
  const seconds = Math.max(Math.floor((Date.now() - date.getTime()) / 1000), 0);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function initials(name = "?") {
  return String(name)
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function truncate(text = "", length = 180) {
  const value = String(text);
  return value.length > length ? `${value.slice(0, length).trim()}...` : value;
}

export function statusLabel(status) {
  return (
    {
      airing: "Airing",
      completed: "Completed",
      upcoming: "Upcoming",
    }[status] || status
  );
}

export function episodeLabel(episode) {
  if (!episode) return "";
  return `Episode ${episode.episodeNumber}`;
}
