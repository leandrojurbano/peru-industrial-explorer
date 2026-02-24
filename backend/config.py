"""Configuration for Peru Industrial Explorer backend."""
import os

# GNews API (optional upgrade — leave empty for RSS-only mode)
GNEWS_API_KEY = os.environ.get("GNEWS_API_KEY", "")
GNEWS_BASE_URL = "https://gnews.io/api/v4/search"
GNEWS_DAILY_LIMIT = 100

# Cache settings
NEWS_CACHE_TTL_SECONDS = 3600   # 1 hour
MAX_ARTICLES_PER_SECTOR = 10

# Google News RSS — primary source (no API key needed, no rate limits)
GOOGLE_NEWS_RSS_BASE = "https://news.google.com/rss/search"
GOOGLE_NEWS_PARAMS = {
    "hl": "es-419",   # Spanish (Latin America)
    "gl": "PE",       # Peru
    "ceid": "PE:es-419",
}

# Backup RSS feeds (Andina = Peruvian state agency)
BACKUP_RSS_FEEDS = {
    "Andina": "https://andina.pe/agencia/rss/noticia.aspx",
}

# Flask settings
STATIC_FOLDER = os.path.join(os.path.dirname(__file__), "..", "app", "dist")
PORT = int(os.environ.get("PORT", 5001))
DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"
