# Todos API

A beginner-friendly REST API for managing todos, built with Express.js.

Todos are stored in an in-memory array, so the data resets to the two seed todos (`Learn JavaScript` and `Learn Node.js`) every time the server restarts. No database is required.

## Prerequisites

- Node.js
- npm (comes with Node.js)

## Installation

```bash
npm install
```

## Running the server

```bash
npm start
```

The server will be available at <http://localhost:3000>.

You can also run it directly without npm:

```bash
node server.js
```

To use a different port, set the `PORT` environment variable:

```bash
# macOS / Linux / Git Bash
PORT=4000 npm start
```

```powershell
# Windows PowerShell
$env:PORT=4000; npm start
```

## Running tests

```bash
npm test
```

The tests use Node's built-in test runner and Supertest. They do not need a running server and clean up the todos they create.

## Project structure

```text
todos-api/
├── server.js          # Express setup, middleware, route mounting, and startup
├── routes/
│   └── todos.js       # In-memory data store and all todo endpoints
├── package.json       # Project configuration and npm scripts
├── package-lock.json  # Pinned dependency versions
└── node_modules/      # Installed packages (excluded from Git)
```

## API usage

Base URL: `http://localhost:3000`

| Method | Route | Description | Success status |
|---|---|---|---|
| GET | `/todos` | Retrieve all todos | 200 |
| GET | `/todos/:id` | Retrieve one todo by its ID | 200 |
| POST | `/todos` | Create a new todo | 201 |
| PUT | `/todos/:id` | Replace an existing todo | 200 |
| DELETE | `/todos/:id` | Delete an existing todo | 200 |

Each todo has this shape:

```json
{
  "id": 1,
  "title": "Learn JavaScript",
  "completed": false
}
```

IDs are positive integers. Any ID that is not a positive integer (for example `abc`, `0x10`, `1.5` or `0`) returns `400` with `{ "error": "Todo id must be a positive integer" }`.

### GET /todos

Retrieve all todos.

```bash
curl http://localhost:3000/todos
```

### GET /todos/:id

Retrieve one todo using its ID. Returns `404` with `{ "error": "Todo not found" }` if no todo has that ID.

```bash
curl http://localhost:3000/todos/1
```

### POST /todos

Create a new todo. `title` must be a non-empty string; it is trimmed before being stored. The new todo is created with `completed: false` and returns status `201`. If `title` is missing, not a string, or only whitespace, the API returns `400` with `{ "error": "Title must be a non-empty string" }`.

```bash
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express"}'
```

### PUT /todos/:id

Update an existing todo. Both fields are required: `title` must be a string and `completed` must be a boolean. This is a full replacement, not a partial update. The title is trimmed before being stored and must not be empty or whitespace-only (`400` with `{ "error": "Title must not be empty" }`). A request without a JSON body is also rejected with `400`. Returns `404` if the todo is not found, or `400` with `{ "error": "Title and completed are required" }` if the body is invalid.

```bash
curl -X PUT http://localhost:3000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn JavaScript","completed":true}'
```

### DELETE /todos/:id

Delete an existing todo. Returns `404` if the todo is not found; otherwise it responds with a success message and the deleted todo.

```bash
curl -X DELETE http://localhost:3000/todos/1
```

Response:

```json
{
  "message": "Todo deleted successfully",
  "todo": {
    "id": 1,
    "title": "Learn JavaScript",
    "completed": false
  }
}
```

## Error responses

Errors are always returned as JSON:

| Status | When | Body example |
|---|---|---|
| 400 | Invalid ID, invalid title, or malformed JSON | `{ "error": "Invalid JSON body" }` |
| 404 | Todo not found or unknown route | `{ "error": "Todo not found" }` |
| 413 | Request body larger than 100 kB | `{ "error": "Request body is too large" }` |
| 500 | Unexpected server error | `{ "error": "Internal server error" }` |
