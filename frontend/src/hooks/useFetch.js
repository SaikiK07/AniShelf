import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";

export default function useFetch(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!url) {
      setData(null);
      setLoading(false);
      setError(null);
      return undefined;
    }

    let active = true;
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    api
      .get(url, { signal: controller.signal })
      .then((response) => {
        if (active) setData(response.data);
      })
      .catch((err) => {
        if (active && err?.code !== "ERR_CANCELED") {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, reloadKey, ...deps]);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  return { data, loading, error, refetch, setData };
}
