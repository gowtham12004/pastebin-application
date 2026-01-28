
# Pastebin-Lite

A small “Pastebin”-like application built with React, TypeScript, and Tailwind CSS.

## Features
- Create text pastes with optional TTL (Time-to-Live) and Max View constraints.
- Shareable URLs for viewing pastes.
- Deterministic testing support via `test_now_ms` query parameter (simulating headers in SPA mode).
- Clean, responsive UI for mobile and desktop.

## Persistence Layer
This version uses **LocalStorage** for persistent storage within the browser. In a production deployment (like Vercel with Next.js), this logic would be moved to server-side routes using Redis or PostgreSQL to ensure data persists across devices and browser sessions.

## Deterministic Testing
To support deterministic time testing:
1. Append `?test_now_ms=<timestamp>` to a paste view URL.
2. The system will use that timestamp to calculate whether the paste has expired.

## Design Decisions
- **SPA with Hash Routing**: Since the environment restricts path manipulation, `HashRouter` is used to allow sharing links (e.g., `/#/p/xyz`).
- **Service Layer Pattern**: All API-like logic is decoupled into a service layer (`pasteService.ts`) to make transitioning to a real backend effortless.
- **Constraints Validation**: Validation happens both at creation time and every time a paste is fetched, ensuring strict adherence to requirements.

## How to run the app locally
1. Ensure you have Node.js installed.
2. Clone the repository.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000` in your browser.
