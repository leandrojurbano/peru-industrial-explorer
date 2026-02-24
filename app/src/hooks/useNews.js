import { useState, useEffect } from "react";
import { NEWS } from "../newsData.js";

/**
 * Custom hook to fetch live news from the Flask API.
 * Falls back to static newsData.js if the API is unavailable.
 */
export function useNews(sectorId) {
  const [articles, setArticles] = useState(NEWS[sectorId] || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!sectorId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/news/${sectorId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data.articles && data.articles.length > 0) {
          setArticles(data.articles);
          setIsLive(true);
        }
        // If API returns empty, keep static fallback (already set)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setIsLive(false);
          // Static fallback data remains displayed
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sectorId]);

  return { articles, loading, error, isLive };
}
