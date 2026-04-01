# d1rect

A live polling and quiz website where hosts can create quiz sessions and participants join with just a room code. No login required.

![image01](./public/ss01.png)
![image02](./public/ss02.png)
![image03](./public/ss03.png)
![image04](./public/ss04.png)

## Features

- Create quiz sessions with multiple-choice questions
- Participants join using a 6-digit room code (no signup)
- Real-time results with bar graphs and voter details
- Host controls: publish, end, and delete sessions

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: Cloudflare D1 (SQLite)
- **Hosting**: Cloudflare Pages

## Project Structure

```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── (host)/            # Host-only routes (dashboard, results)
│   ├── (participant)/     # Participant routes (quiz, results)
│   └── api/               # API endpoints
├── components/
│   ├── ui/                # Reusable UI components (Button, Modal, etc.)
│   ├── host/              # Host dashboard components
│   └── participant/       # Participant quiz components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities (database, API helpers)
└── types/                 # TypeScript type definitions
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Create D1 database
pnpm wrangler d1 create <name-for-your-db>

# Initialize schema
pnpm wrangler d1 execute <db-name> --file=schema.sql

# Run development server
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

```bash
pnpm run deploy
```

Deploys to Cloudflare Pages using `opennextjs-cloudflare`.
