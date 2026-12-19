import AnimeCard from "./AnimeCard";
import { EmptyState, ErrorState } from "./States";

export default function AnimeGrid({
  anime = [],
  loading = false,
  error = "",
  onRetry,
  emptyTitle = "No anime found",
  emptyMessage = "Try a different search or clear the filters.",
  action,
}) {
  if (loading) {
    return <p className="loading">Loading anime...</p>;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!anime.length) {
    return (
      <EmptyState title={emptyTitle} message={emptyMessage} action={action} />
    );
  }

  return (
    <div className="anime-grid">
      {anime.map((item) => (
        <AnimeCard key={item._id} anime={item} />
      ))}
    </div>
  );
}
