"""
News service: Google News RSS (primary) + backup RSS + optional GNews API.
1-hour TTL cache. Compatible with Python 3.9.6.
"""
import time
import logging
import re
from typing import List, Dict, Optional
from datetime import datetime
from urllib.parse import urlencode

import requests

try:
    import feedparser
except ImportError:
    feedparser = None
    logging.warning("feedparser not installed. Run: pip3 install feedparser")

from config import (
    GNEWS_API_KEY, GNEWS_BASE_URL, GNEWS_DAILY_LIMIT,
    NEWS_CACHE_TTL_SECONDS, MAX_ARTICLES_PER_SECTOR,
    GOOGLE_NEWS_RSS_BASE, GOOGLE_NEWS_PARAMS, BACKUP_RSS_FEEDS,
)
from sector_keywords import SECTOR_KEYWORDS

logger = logging.getLogger(__name__)

# ── In-memory cache ──────────────────────────────────────────────
_cache = {}  # type: Dict[str, Dict]

# ── GNews daily counter ──────────────────────────────────────────
_gnews_call_count = 0
_gnews_count_date = None  # type: Optional[str]

_HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WORD_CACHE = {}  # type: Dict[str, re.Pattern]


def _term_matches(term, text):
    # type: (str, str) -> bool
    """Match term using word boundaries to avoid false positives like 'plata' in 'plataforma'."""
    if term not in _WORD_CACHE:
        # Use word boundaries for short terms (<=6 chars) to avoid substring false positives
        if len(term) <= 6:
            _WORD_CACHE[term] = re.compile(r"\b" + re.escape(term) + r"\b", re.IGNORECASE)
        else:
            _WORD_CACHE[term] = re.compile(re.escape(term), re.IGNORECASE)
    return bool(_WORD_CACHE[term].search(text))


def _today_str():
    return datetime.utcnow().strftime("%Y-%m-%d")


def _strip_html(text):
    # type: (str) -> str
    return _HTML_TAG_RE.sub("", text or "").strip()


def _can_call_gnews():
    global _gnews_call_count, _gnews_count_date
    today = _today_str()
    if _gnews_count_date != today:
        _gnews_count_date = today
        _gnews_call_count = 0
    return _gnews_call_count < GNEWS_DAILY_LIMIT


def _increment_gnews_count():
    global _gnews_call_count
    _gnews_call_count += 1


# ── Google News RSS fetcher (PRIMARY) ────────────────────────────
def _fetch_google_news(sector_id):
    # type: (str) -> List[Dict]
    """Fetch sector news via Google News RSS. No API key, no rate limits."""
    if feedparser is None:
        return []

    kw = SECTOR_KEYWORDS.get(sector_id)
    if not kw or "google_news_query" not in kw:
        return []

    params = dict(GOOGLE_NEWS_PARAMS)
    params["q"] = kw["google_news_query"]
    url = GOOGLE_NEWS_RSS_BASE + "?" + urlencode(params)

    try:
        resp = requests.get(url, timeout=15, headers=_HEADERS)
        feed = feedparser.parse(resp.content)
        results = []  # type: List[Dict]

        for entry in feed.entries[:30]:
            # Parse date
            published = ""
            if hasattr(entry, "published_parsed") and entry.published_parsed:
                try:
                    published = time.strftime("%Y-%m-%d", entry.published_parsed)
                except Exception:
                    pass

            # Extract source from title (Google News format: "Title - Source")
            title = entry.get("title", "")
            source = ""
            if " - " in title:
                parts = title.rsplit(" - ", 1)
                title = parts[0].strip()
                source = parts[1].strip()

            results.append({
                "title": title,
                "url": entry.get("link", ""),
                "source": source or "Google News",
                "date": published,
                "image": "",
                "description": _strip_html(entry.get("summary", ""))[:200],
            })

        logger.info("Google News: %d articles for %s", len(results), sector_id)
        return results

    except Exception as exc:
        logger.error("Google News fetch failed for %s: %s", sector_id, exc)
        return []


# ── Backup RSS fetcher (Andina etc.) ─────────────────────────────
def _fetch_backup_rss(sector_id):
    # type: (str) -> List[Dict]
    if feedparser is None:
        return []

    kw = SECTOR_KEYWORDS.get(sector_id)
    if not kw:
        return []

    terms = kw.get("rss_terms", [])
    results = []  # type: List[Dict]

    for feed_name, feed_url in BACKUP_RSS_FEEDS.items():
        try:
            resp = requests.get(feed_url, timeout=10, headers=_HEADERS)
            feed = feedparser.parse(resp.content)
            for entry in feed.entries[:50]:
                title = entry.get("title", "")
                summary = entry.get("summary", "")
                combined = title + " " + summary

                if any(_term_matches(term, combined) for term in terms):
                    published = ""
                    if hasattr(entry, "published_parsed") and entry.published_parsed:
                        try:
                            published = time.strftime("%Y-%m-%d", entry.published_parsed)
                        except Exception:
                            pass

                    results.append({
                        "title": entry.get("title", ""),
                        "url": entry.get("link", ""),
                        "source": feed_name,
                        "date": published,
                        "image": "",
                        "description": _strip_html(entry.get("summary", ""))[:200],
                    })
        except Exception as exc:
            logger.error("Backup RSS failed for %s (%s): %s", feed_name, feed_url, exc)

    results.sort(key=lambda x: x["date"], reverse=True)
    return results[:10]


# ── GNews API fetcher (optional upgrade) ─────────────────────────
def _fetch_gnews(sector_id):
    # type: (str) -> List[Dict]
    kw = SECTOR_KEYWORDS.get(sector_id)
    if not kw or not GNEWS_API_KEY:
        return []

    if not _can_call_gnews():
        logger.warning("GNews daily limit reached")
        return []

    params = {
        "q": kw["gnews_query"],
        "lang": "es",
        "country": "pe",
        "max": 10,
        "apikey": GNEWS_API_KEY,
    }

    try:
        resp = requests.get(GNEWS_BASE_URL, params=params, timeout=10)
        _increment_gnews_count()
        resp.raise_for_status()
        data = resp.json()
        return [
            {
                "title": a.get("title", ""),
                "url": a.get("url", ""),
                "source": a.get("source", {}).get("name", ""),
                "date": (a.get("publishedAt", ""))[:10],
                "image": a.get("image", ""),
                "description": (a.get("description", "") or "")[:200],
            }
            for a in data.get("articles", [])
        ]
    except Exception as exc:
        logger.error("GNews fetch failed for %s: %s", sector_id, exc)
        return []


# ── Public API ──────────────────────────────────────────────────
def get_news(sector_id):
    # type: (str) -> List[Dict]
    """
    Strategy:
    1. Check cache (1-hour TTL)
    2. Google News RSS (primary — no limits, sector-specific queries)
    3. Backup RSS (Andina — keyword-filtered)
    4. GNews API (if key set)
    5. Merge, deduplicate, cache, return
    """
    if sector_id not in SECTOR_KEYWORDS:
        return []

    # Check cache
    cached = _cache.get(sector_id)
    if cached and (time.time() - cached["timestamp"]) < NEWS_CACHE_TTL_SECONDS:
        logger.info("Cache hit for %s (%d articles)", sector_id, len(cached["data"]))
        return cached["data"]

    logger.info("Cache miss for %s — fetching fresh news", sector_id)

    # Fetch from all sources
    google_articles = _fetch_google_news(sector_id)
    backup_articles = _fetch_backup_rss(sector_id)
    gnews_articles = _fetch_gnews(sector_id)

    # Merge: Google News first, then backup RSS, then GNews API
    combined = google_articles + backup_articles + gnews_articles

    # Deduplicate by URL
    seen_urls = set()  # type: set
    deduped = []  # type: List[Dict]
    for article in combined:
        url = article.get("url", "")
        if url and url not in seen_urls:
            seen_urls.add(url)
            deduped.append(article)

    # Sort newest first, limit
    deduped.sort(key=lambda x: x.get("date", ""), reverse=True)
    result = deduped[:MAX_ARTICLES_PER_SECTOR]

    # Cache
    _cache[sector_id] = {"data": result, "timestamp": time.time()}
    logger.info("Cached %d articles for %s", len(result), sector_id)

    return result


def clear_cache(sector_id=None):
    # type: (Optional[str]) -> None
    if sector_id:
        _cache.pop(sector_id, None)
    else:
        _cache.clear()
