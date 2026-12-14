# API Mock

A lightweight mock API and request inspector. Register, get your own endpoint URL, send HTTP requests to it from anywhere, and watch them appear live in a web dashboard.

Think of it as a simple webhook catcher for development — similar in spirit to tools like webhook.site or RequestBin, but self-hosted and per-user.

## The idea

When you're building an app that receives webhooks or API callbacks, you often need to:

1. See exactly what the sender is posting (headers, query params, body)
2. Test without deploying your real backend
3. Share a temporary URL with a third-party service

API Mock gives each user a personal catch-all endpoint. Any HTTP method (`GET`, `POST`, `PUT`, etc.) sent to your URL is logged and shown in the inspector. The mock always responds with:

```json
{ "ok": true }
```

Your request history is private — only you can view it after logging in.

## How it works

```
External service                API Mock server                 Your browser
      |                               |                              |
      |  POST /you/secret/webhook       |                              |
      |-------------------------------> |  save request to DB          |
      |                               |------------------------------> |  SSE: new request
      |  { "ok": true }               |                              |  show in inspector
      | <----------------------------- |                              |
```

1. **Register / login** — create an account at `/`
2. **Copy your endpoint** — shown on the dashboard at `/app`
3. **Send requests** — point any HTTP client, webhook, or curl at your URL
4. **Inspect live** — requests stream into the dashboard in real time via Server-Sent Events

## Endpoint URL format

```
http://localhost:3000/<username>/<secret-token>/any/path/you/want
```

- **Username** — your account name (3–32 chars, lowercase letters, numbers, dash, underscore)
- **Secret token** — a random 64-character hex string generated per account
- **Path** — anything after the token; all paths hit the same mock handler

The secret token prevents others from spamming your endpoint if they only know your username. You can rotate it from the dashboard if it ever leaks.

## Quick start

**Requirements:** Node.js 18+, Docker (for PostgreSQL)

```bash
# Install dependencies
npm install

# Start the database
npm run db:up

# Run migrations
npm run db:migrate

# Start the server
npm start
```

Open [http://localhost:3000](http://localhost:3000), register, and copy your endpoint from the dashboard.

### Run with Docker Compose

Build and start the app and PostgreSQL together:

```bash
docker compose up --build -d
```

Open [http://localhost:3000](http://localhost:3000). The app applies database migrations when it starts. To use a non-default database password, set `POSTGRES_PASSWORD` in your environment before starting Compose.

### Publish the image to Docker Hub

Replace `<dockerhub-username>` with your Docker Hub username:

```bash
docker login -u <dockerhub-username>
docker build -t <dockerhub-username>/apimock:latest .
docker push <dockerhub-username>/apimock:latest
```

The published image expects a PostgreSQL database and these environment variables:

```text
DATABASE_URL=postgresql://<user>:<password>@<database-host>:5432/<database-name>?schema=public
PORT=3000
```

### Environment

Create a `.env` file (or use the defaults):

```
DATABASE_URL="postgresql://apimock:apimock@localhost:5433/apimock?schema=public"
PORT=3000
```

### Expose to the internet (optional)

To receive webhooks from external services while developing locally:

```bash
npm run start:ngrok
```

This starts the server and an ngrok tunnel on port 3000.

## Features

| Feature | Description |
|---------|-------------|
| Catch-all mock endpoint | Any HTTP method, any path under your URL |
| Live inspector | Requests appear instantly via SSE |
| Request details | Method, path, query, headers, and body |
| History | Last 200 requests kept per user |
| Secret URL | Username + token required to send requests |
| Token rotation | Invalidate old URLs and generate a new secret |
| CORS enabled | External browsers and services can call your endpoint |

## Project structure

```
ApiMock/
├── server.js              # Express app entry point
├── prisma/                # Database schema and migrations
├── public/                # Login page and inspector UI
└── src/
    ├── controllers/       # Route handlers
    ├── middleware/        # Session auth
    ├── routes/            # API, inspector, and mock routes
    └── services/          # Auth, request logging, SSE
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start the server |
| `npm run start:ngrok` | Start server + ngrok tunnel |
| `npm run db:up` | Start PostgreSQL via Docker |
| `npm run db:down` | Stop PostgreSQL |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:studio` | Open Prisma Studio |

## Tech stack

- **Express 5** — HTTP server
- **PostgreSQL + Prisma** — users, sessions, request logs
- **Server-Sent Events** — live request streaming to the dashboard
- **Cookie sessions** — login for the inspector UI
