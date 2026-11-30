# Web Wonders Server

Backend API for the Web Wonders blog platform. Built with Express and MongoDB.
Each user has their own blog collection and wishlist collection, keyed by email.

## Setup

```bash
npm install
```

Create a `.env` file with your MongoDB Atlas credentials:

```env
DB_USER=<mongodb-user>
DB_PASSKEY=<mongodb-password>
PORT=8000
```

Then start the server:

```bash
npm start
```

## API

### Blogs

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/blog` | List all blog collections |
| GET | `/blog/:email` | List a user's blogs (see query options below) |
| POST | `/blog/:email` | Publish a new blog |
| DELETE | `/blog/:email/:id` | Delete one of the user's blogs |

`GET /blog/:email` supports these query parameters:

| Parameter | Description | Default |
| --------- | ----------- | ------- |
| `search` | Case-insensitive match against a blog's `title` or `category` | — |
| `category` | Only return blogs in this category | — |
| `sort` | `newest` or `oldest` | `newest` |
| `page` | Page number (starts at 1) | `1` |
| `limit` | Blogs per page (max 50) | `10` |

Example: `GET /blog/user@example.com?search=react&sort=oldest&page=2&limit=5`

The response is:

```json
{
  "total": 42,
  "page": 2,
  "limit": 5,
  "blogs": []
}
```

### Wishlist

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/wishlist/:email` | List a user's wishlist blogs |
| POST | `/wishlist/:email` | Add a blog to the wishlist |
| DELETE | `/wishlist/:id` | Remove a blog from the wishlist (send `{ "email": "..." }` in the body) |

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
