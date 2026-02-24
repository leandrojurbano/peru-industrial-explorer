"""
Flask backend for Peru Industrial Explorer.
Serves the React frontend (production) and provides live news API.
"""
import os
import logging

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import STATIC_FOLDER, PORT, DEBUG
from news_service import get_news, clear_cache
from sector_keywords import SECTOR_KEYWORDS

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

app = Flask(
    __name__,
    static_folder=STATIC_FOLDER,
    static_url_path="",
)

# CORS for Vite dev server
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])


# ── API Routes ──────────────────────────────────────────────────

@app.route("/api/news/<sector_id>")
def api_news(sector_id):
    """Return live news articles for a sector."""
    if sector_id not in SECTOR_KEYWORDS:
        return jsonify({
            "error": "Unknown sector",
            "valid_sectors": sorted(SECTOR_KEYWORDS.keys()),
        }), 404

    articles = get_news(sector_id)
    return jsonify({
        "sector": sector_id,
        "count": len(articles),
        "articles": articles,
    })


@app.route("/api/news/<sector_id>/refresh")
def api_news_refresh(sector_id):
    """Force-refresh news cache for a sector."""
    if sector_id not in SECTOR_KEYWORDS:
        return jsonify({"error": "Unknown sector"}), 404

    clear_cache(sector_id)
    articles = get_news(sector_id)
    return jsonify({
        "sector": sector_id,
        "count": len(articles),
        "articles": articles,
        "refreshed": True,
    })


@app.route("/api/sectors")
def api_sectors():
    """Return list of valid sector IDs."""
    return jsonify({"sectors": sorted(SECTOR_KEYWORDS.keys())})


@app.route("/api/health")
def api_health():
    """Health check."""
    return jsonify({"status": "ok", "version": "1.0.0"})


# ── Static File Serving (Production) ────────────────────────────

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """
    Serve React build. Any path not matching a real file
    returns index.html for client-side routing.
    """
    if path and os.path.exists(os.path.join(STATIC_FOLDER, path)):
        return send_from_directory(STATIC_FOLDER, path)
    index_path = os.path.join(STATIC_FOLDER, "index.html")
    if os.path.exists(index_path):
        return send_from_directory(STATIC_FOLDER, "index.html")
    return jsonify({
        "error": "Frontend not built. Run: cd app && npm run build",
        "api_available": True,
    }), 200


# ── Entry Point ─────────────────────────────────────────────────

if __name__ == "__main__":
    logger.info("Starting Peru Industrial Explorer backend on port %d", PORT)
    logger.info("Static folder: %s (exists: %s)", STATIC_FOLDER, os.path.exists(STATIC_FOLDER))
    logger.info("API endpoints: /api/news/<sector>, /api/sectors, /api/health")
    app.run(host="0.0.0.0", port=PORT, debug=DEBUG)
