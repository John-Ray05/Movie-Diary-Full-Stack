# Movie Diary

Movie Diary is an Angular movie watchlist for tracking films you want to watch, are watching, or have watched. The app supports searching the list, adding movies, viewing movie details, and archiving movies.

## Requirements

- Node.js and npm

## Getting started

Install the project dependencies:

```bash
npm install
```

The app uses JSON Server as a local API. Start it in one terminal:

```bash
npm run start:api
```

Start the Angular development server in a second terminal:

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200). The Angular dev server proxies `/api` requests to JSON Server at `http://localhost:3000`; keep both processes running while using the app.

## Available scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Angular development server with the API proxy |
| `npm run start:api` | Start JSON Server using `db.json` on port 3000 |
| `npm run build` | Build the Angular app |
| `npm test` | Run the Angular unit tests |

This repository is an Angular application; it does not contain a Laravel `artisan` file or an `npm run dev` script.

## Unit tests

The project uses Jasmine with the Karma runner and Angular's HTTP testing utilities.
No JSON Server process is needed for tests; API requests are mocked.

```bash
npm run test:ci
```

This runs the complete suite once in ChromeHeadless. If Chrome is not installed,
set `CHROME_BIN` to a Chromium browser executable (for example Microsoft Edge).
On Windows PowerShell:

```powershell
$env:CHROME_BIN = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:ci
```

Behavior tests cover:
- Movie API loading, failed requests, saved state, and partial bulk archive failures.
- Search by title, genre, and year, excluding archived movies.
- Form validation, trimmed inputs, zero ratings, save failure, and retry state.
- Bulk archive selection, duplicate submission prevention, and retry after failure.

Run `npm run test:ci -- --code-coverage` to generate a local coverage report.
