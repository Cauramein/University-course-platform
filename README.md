# University Course Platform

Assignment 2 · Variant 10 · Shyngys Zaikenov · 252276

An Express 5 + EJS web application structured with the MVC pattern (routes, controllers, services, repositories, middlewares, and views). Manages university courses in a JSON file and keeps the A1 AITU GPA calculator.

## Run locally

Use Node.js 22 or later.

```sh
npm install
npm test
npm start
```

Open `http://localhost:3000/` or set `PORT` before starting. Use `npm run dev` for watch mode.

## Pages (EJS)

| Method | Path | Purpose | Status |
|---|---|---|---|
| GET | `/` | Home page | 200 |
| GET | `/courses` | Course list with `?q=`, `?language=`, `?sort=`, `?order=` | 200 / 400 |
| GET | `/courses/new` | Empty create form | 200 |
| POST | `/courses` | Create course (PRG redirect) | 303 / 400 / 409 |
| GET | `/courses/:id` | Course details | 200 / 404 |
| GET | `/courses/:id/edit` | Pre-filled edit form | 200 / 404 |
| POST | `/courses/:id` | Update course (PRG redirect) | 303 / 400 / 404 / 409 |
| POST | `/courses/:id/delete` | Delete course | 303 / 404 |
| GET | `/calculator` | A1 GPA calculator (EJS view) | 200 |
| POST | `/calculator` | Calculate GPA | 200 / 400 |
| GET | `/about` | Student, variant and AITU grading scale | 200 |

## JSON API

| Method | Path | Response |
|---|---|---|
| GET | `/api/courses` | JSON array (supports `q`, `language`, `sort`, `order`) |
| GET | `/api/courses/:id` | Single course JSON or `404` JSON |
| GET | `/api/calculate` | A1 GPA calculator result JSON or `400` JSON |

## Business Rule

Every course must have a **unique `code`** (case-insensitive, e.g. `WT1208`). Creating or updating a course with a code that already belongs to another record is rejected in `services/courses.service.js` with **`409 Conflict`**.

## Decisions

The app is split into `app.js` (configuration, middleware chain, routes) and `server.js` (port listener) so it stays testable. Data access is isolated in `models/courses.repository.js` with a promise queue for safe concurrent writes, so swapping JSON for PostgreSQL in A3 will only require changing the repository layer. All user input is escaped with `<%= %>` in EJS templates to prevent XSS, and a single `validate(schema)` middleware factory is reused by both create and update routes. The A1 AITU GPA calculator logic remains `in lib/calculator.js` and is accessible via `/calculator` and `/api/calculate`

## Screenshots

![Course list with filters](screenshots/a2/list-filtered.png)
![Form with validation errors](screenshots/a2/form-errors.png)
![Course details](screenshots/a2/details.png)
![404 error page](screenshots/a2/error-404.png)
![XSS escaping test](screenshots/a2/xss-test.png)