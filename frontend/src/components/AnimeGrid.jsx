import AnimeCard from "./AnimeCard";
import { EmptyState, ErrorState, SkeletonCard } from "./States";

export default function AnimeGrid({
  anime = [],
  loading = false,
  error = "",
  onRetry,
  emptyTitle = "No anime found",
  emptyMessage = "Try a different search or clear some filters.",
  skeletonCount = 12,
  action,
}) {
  if (loading) {
    return (
      <div className="anime-grid" aria-busy="true">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!anime.length) {
    return (
      <EmptyState
        title={emptyTitle}
        message={emptyMessage}
        action={action}
        icon="search"
      />
    );
  }

  return (
    <div className="anime-grid">
      {anime.map((item, index) => (
        <AnimeCard key={item._id} anime={item} index={index} />
      ))}
    </div>
  );
}
