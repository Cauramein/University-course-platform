# University Course Platform

Assignment 1 · Variant 10 · Shyngys Zaikenov · 252276

Enter one or more courses. Each needs positive whole credits (technical maximum 1,000,000,000 per course) and a whole percentage from 0 to 100. Repeat both keys for each course in order. The API pairs the nth credits value with the nth percentage and returns grades in that order.

| Percentage | Letter | Points |
|---|---|---:|
|95–100|A|4.00|
|90–94|A-|3.67|
|85–89|B+|3.33|
|80–84|B|3.00|
|75–79|B-|2.67|
|70–74|C+|2.33|
|65–69|C|2.00|
|60–64|C-|1.67|
|55–59|D+|1.33|
|50–54|D|1.00|
|25–49|FX|0|
|0–24|F|0|

GPA = sum of credits × points for each course divided by total credits, including F and FX. For the sample, (5 × 4 + 3 × 3.33 + 2 × 2.67) / 10 = 3.533, rounded to 3.53.

## Run locally

Use Node.js 22 or later. No external packages are required.

~~~sh
npm install
npm test
npm start
~~~

Open http://localhost:3000/ or set PORT before starting. Use npm run dev for watch mode.

## HTTP routes

| Method | Path | Response |
|---|---|---|
| GET | / | HTML form |
| GET | /style.css | CSS |
| POST | /calculate | URL-encoded repeated credits and percentage pairs → HTML result or 400. Maximum 10 KB, otherwise 413 |
| GET | /api/calculate?credits=5&percentage=96&credits=3&percentage=85&credits=2&percentage=78 | JSON with input, result and calculatedAt. Invalid scores return 400 |
| GET | /api/history?limit=10 | Newest first. Default 20, range 1–100, otherwise 400 |
| DELETE | /api/history | Clears local history, returns 204 |
| GET | /api/history.csv | CSV download |
| GET | /history | Latest 10 records in HTML |
| GET | /about | Student and variant details |

Successful calculations append to data/history.json, including API calls. Missing routes return 404. Unsupported methods return 405 with Allow. A damaged history file causes 500 for storage requests. Stop the server and back up that file before repairing the JSON.

Import University.postman_collection.json in Postman. Select AITU GPA and click Send. Expect 200 and a result of {"grades":[{"letter":"A","points":4},{"letter":"B+","points":3.33},{"letter":"B-","points":2.67}],"totalCredits":10,"gpa":3.53}. The last collection request deletes all local history.

## Decisions

The server is built solely with Node.js built-in modules (`http`, `fs/promises`, `crypto`, `node:test`) to avoid framework overhead and demonstrate low-level request streaming and routing. Routing uses a `Map` keyed by `"METHOD /path"` so unknown routes (`404`) and wrong methods (`405` with `Allow`) are handled uniformly in one place. Calculation logic in `lib/calculator.js` is isolated as a pure function with zero I/O, making it straightforward to unit-test boundary scores. History persistence in `lib/storage.js` serializes writes through a promise queue so concurrent requests never overwrite `data/history.json`.

## Screenshots

![Form](screenshots/form.png)
![Result](screenshots/result.png)
![Invalid form](screenshots/error-400.png)
![History](screenshots/history.png)
![Postman](screenshots/postman.png)
![Postman Full](screenshots/postman_full.png)