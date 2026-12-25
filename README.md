# CareerVerse AI

[Open CareerVerse AI](https://careerverse-ai-4e7w.onrender.com) · The public demo uses the built-in study guides and runs independently of OpenRouter.

![A student looking out across a mountain valley towards a ringed planet](frontend/public/horizon.webp)

CareerVerse helps students choose a tech career and turn it into a portfolio project. Compare 24 roles, see which skills you already have, and follow a practice plan that fits your week.

Built by **Mohammed Waseem** with React, Vite, Express and optional OpenRouter chat.

## Run locally

Use Node.js 24 and npm. Open a terminal in the project root and run these commands.

```sh
npm run setup
npm start
```

Open [localhost on port 5000](http://localhost:5000). Setup installs both lockfiles and builds the frontend. Restart the server after rebuilding or editing server variables.

The assessment, role comparison, dashboard, PDF export and quick guides work without an API key. The career guide displays the available exercises directly when live chat is off. To enable live chat, copy `backend/.env.example` to `backend/.env` and set `OPENROUTER_API_KEY` on the server. Set `OPENROUTER_MODEL` to a model available to your account. The default is `openai/gpt-4o-mini`. Provider charges and limits may apply. Keep keys out of Git and all Vite variables.

## Try it

1. Select **AI & ML** in the assessment.
2. Choose Python, React, APIs and JavaScript, then pick Creative and eight hours per week.
3. Open the **AI Application Developer** result. The profile shares four of five skills. The plan starts with an exercise on evaluating model answers.
4. Compare it with another role, set a goal and check off a task. Reload the page or switch careers to see how progress is retained.
5. Open the report, select a role and download its PDF. The export includes the scores, project, schedule, completion marks and study options.

## How recommendations work

Scoring runs in the browser. OpenRouter is used only for messages sent through the mentor.

| Signal | Points | Calculation |
| --- | ---: | --- |
| Interest | 50 | The career area is one of the selected interests |
| Skills | 0–40 | 40 times the fraction of listed skills selected, rounded |
| Work style | 10 | The chosen style matches the role |

The report ranks up to five roles sharing an interest or skill. Ties favour more shared skills, then catalogue order. Scores describe overlap with a small curated catalogue. A high score does not guarantee employment. Salary and demand examples are illustrative. Check university and exam requirements with the relevant institution.

Each unselected skill adds a practice exercise. Experience changes the estimated practice time. Weekly hours set the deadlines. Every path includes a build, a check and a short case study. Changing goals preserves the checklist for each role. Editing a profile preserves an existing goal until you select a new one.

## Data and limitations

The profile, goal and task identifiers live in local storage on this browser. Use **Clear profile and all progress** on the dashboard to remove them. There is no account or cross-device sync.

A live mentor request includes the question, up to six prior live messages and relevant study context, including the role, skills, experience, weekly hours and next task. The app excludes the profile name. Avoid sharing personal information in chat. Closing the dialog clears its in-memory conversation. Quick guides are generated locally.

The server validates messages, sets a 30-second upstream timeout and limits calls to 30 per minute per server process, shared by all users. Configure access controls, shared quotas and provider spending limits before offering a paid model at scale.

## Development and checks

After setup, run `npm start` in one terminal and `npm run dev --prefix frontend` in another. Open the Vite URL for hot reload. The Vite dev server proxies API requests to port 5000.

- `npm test` runs the ranking, roadmap, storage and API tests. Provider responses are simulated.
- `npm run check` also runs frontend lint and a production build.
- `GET /api/health` reports server availability and whether a mentor key is configured.
- `POST /api/chat` accepts a message, optional history and study context. It returns a reply or a safe error.

The role catalogue, project briefs and exercises live under `frontend/src/data`. Keep career IDs and task keys stable when editing them. The matching and planning functions live under `frontend/src/utils`. The Express app is in `backend/app.js`.

## Hosting options

For a single service, build from the repository root with `npm run setup` and start with `npm start`. Express serves the built frontend and API on the same port. Set the server environment variables on the host.

For separate services, use `backend` as the API root with `npm ci` and `npm start`. Use `frontend` as the Vite root with `npm run build` and publish `dist`. The included Vercel rewrite sends API requests to the project's original Render backend and handles direct links to app routes. Update that destination if the backend moves. Deploy the updated backend too for follow-up chat and study context.

For direct requests between origins, set the frontend build variable `VITE_API_URL` to the backend origin without a trailing API path and set `CLIENT_ORIGIN` on the backend to a comma-separated list of allowed frontend origins.
