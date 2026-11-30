# Changelog

## v1.1.0 — 2026-11-30

### Added
- `GET /blog/:email` now supports `search` (matches `title` or `category`,
  case-insensitive), `category` filter, `sort` (`newest` / `oldest`) and
  pagination (`page`, `limit`, max 50). The response is now
  `{ total, page, limit, blogs }`.
- `DELETE /blog/:email/:id` deletes one of a user's blogs.

### Fixed
- Removed the duplicate `app.listen()` at the bottom of `index.js`. The server
  now listens only once, from inside `run()`, so it no longer fails with
  `EADDRINUSE` on startup.

### Docs
- Added `README.md` with setup instructions and the full API reference.

## v1.0.0 — 2024-05

- Initial release: per-user blog and wishlist collections backed by MongoDB.
- Endpoints: `GET /blog`, `GET /blog/:email`, `POST /blog/:email`,
  `GET /wishlist/:email`, `POST /wishlist/:email`, `DELETE /wishlist/:id`.
