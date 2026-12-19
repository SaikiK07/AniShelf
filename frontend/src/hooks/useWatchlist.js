import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function useWatchlist() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState(null);

  const isSaved = useCallback(
    (animeId) => (user?.watchlist || []).includes(String(animeId)),
    [user]
  );

  const toggle = useCallback(
    async (anime) => {
      if (!user) {
        addToast("Please sign in to use your watchlist", "info");
        navigate("/login");
        return null;
      }

      setBusyId(String(anime._id));

      try {
        const { data } = await api.post(`/users/watchlist/${anime._id}`);
        await refreshUser();
        addToast(
          data.inWatchlist
            ? `${anime.title} added to your watchlist`
            : `${anime.title} removed from your watchlist`,
          "success"
        );
        return data.inWatchlist;
      } catch (error) {
        addToast(getErrorMessage(error), "error");
        return null;
      } finally {
        setBusyId(null);
      }
    },
    [user, refreshUser, addToast, navigate]
  );

  return { toggle, isSaved, busyId };
}
