# Todo Task Project

A full-stack todo application with a React Native (TypeScript) mobile client and a Node.js + Express + PostgreSQL backend. Both layers ship with automated tests and local-development tooling.

## Project Structure

- `frontend/` – React Native CLI app written in TypeScript
- `backend/` – Node.js + Express REST API backed by PostgreSQL
- `.env` – Runtime variables consumed by the backend (copy from `.env.example`)

## Prerequisites

- Node.js 18+
- npm 9+
- PostgreSQL 13+ running locally
- React Native tooling:
  - Xcode + iOS simulator for iOS builds (macOS only)
  - Android Studio + Android emulator (or a physical device) for Android builds
  - Watchman (recommended on macOS) and the React Native CLI (`npx react-native --version`)

## Environment Variables

Copy the template and adjust values to match your local PostgreSQL installation:

```
cp .env.example .env
```

```
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=todo_app
POSTGRES_TEST_DB=todo_app_test
PORT=4000
API_BASE_URL=http://localhost:4000
```

Create the databases before running the backend:

```
createdb todo_app
createdb todo_app_test
```

## Backend (Node.js + Express + PostgreSQL)

1. Install dependencies:
   ```
   cd backend
   npm install
   ```
2. Run database migrations (the app auto-creates the `todos` table on start).
3. Start the development server (runs the TypeScript source through `ts-node`):
   ```
   npm run dev
   ```
   The server listens on `http://localhost:4000` by default.
4. Run tests (uses the `POSTGRES_TEST_DB` database):
   ```
   npm test
   ```

### API Endpoints

- `GET /todos` – list all todos
- `POST /todos` – create a todo, body: `{ "text": "Buy milk" }`
- `PUT /todos/:id` – update completion status, body: `{ "completed": true }`
- `DELETE /todos/:id` – remove a todo permanently

## Frontend (React Native + TypeScript)

The client is a React Native CLI app that calls the backend API defined above.

1. Install dependencies:
   ```
   cd frontend
   npm install
   ```
2. Ensure `API_BASE_URL` is set in your `.env` file to a reachable backend address for your emulator/device.
3. Start Metro Bundler:
   ```
   npm start
   ```
4. In a separate terminal, launch a platform build (requires device/emulator):
   ```
   npm run ios
   ```
   or
   ```
   npm run android
   ```
   Ensure the backend is running so the app can fetch data.
5. Run unit tests:
   ```
   npm test
   ```

## Testing Overview

- Frontend: `cd frontend && npm test` (Jest snapshot/unit tests)
- Backend: `cd backend && npm test` (Jest + Supertest hitting the Express app; uses `POSTGRES_TEST_DB`)

## Useful cURL Commands

```
# List todos
curl http://localhost:4000/todos

# Create todo
curl -X POST http://localhost:4000/todos \
  -H "Content-Type: application/json" \
  -d '{"text":"Buy groceries"}'

# Toggle completion
curl -X PUT http://localhost:4000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete todo
curl -X DELETE http://localhost:4000/todos/1
```

## Linting & Formatting

React Native tooling includes an ESLint config (`npm run lint` inside `frontend`). You can add additional linters/formatters as required.

## Troubleshooting

- Ensure PostgreSQL is running and accessible using the credentials in `.env`.
- If tests fail due to database connections, verify that the test database exists and is empty.
- Remember to run `npm install` separately in both `frontend` and `backend` directories.
- When testing on a physical device or emulator, ensure the API base URL resolves (use your machine’s LAN IP or `localhost` via port forwarding).
