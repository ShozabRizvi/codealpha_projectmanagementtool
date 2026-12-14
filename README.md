# Tessela

Tessela is a student-built project-management application created as part of a full-stack development internship. It includes a workspace dashboard, project summaries, a drag-and-drop Kanban board, task details, comments, team invitations and progress views.

## Technology stack

**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Recharts and Heroicons.

**Backend:** Node.js, Express, Prisma, SQLite, JWT authentication, bcrypt, Multer and Nodemailer.

## Run the full-stack application locally

### 1. Backend

Open a terminal:

```cmd
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-random-secret-of-at-least-32-characters"
CLIENT_URL="http://localhost:5173"
```

Use a private random JWT secret. Do not commit `.env` to GitHub.

Create the local SQLite schema and generate the Prisma client:

```cmd
npx prisma db push
npx prisma generate
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend

Open a second terminal:

```cmd
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SHOWCASE_MODE=false
```

Start the frontend:

```cmd
npm run dev
```

Open `http://localhost:5173`.

The local version uses the Express API and SQLite database configured above.

## Public showcase deployment with GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. It publishes a static showcase from the `showcase/tessela-refresh` branch.

### Enable Pages

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Save the setting.
4. If the `github-pages` environment has deployment-branch restrictions, allow `showcase/tessela-refresh`.

### Publish

Push the `showcase/tessela-refresh` branch. GitHub Actions installs the frontend dependencies, builds Vite with the repository base path and showcase mode, then deploys the static site.

Expected URL:

`https://shozabrizvi.github.io/codealpha_projectmanagementtool/`

You can also start the workflow from the repository **Actions** tab using **Deploy Tessela showcase to GitHub Pages → Run workflow**.

### What works in the hosted showcase

- Explore the dashboard, sample projects, team members and recent activity.
- Browse the Kanban board and move tasks between columns.
- Create sample projects and tasks, add comments and review progress.
- Use the command palette and responsive navigation.
- Changes are stored in the visitor's browser using local storage.

The Pages build is a frontend-only demonstration. It does not run the Express server, connect to SQLite, create real user accounts, send real email invitations or persist data across different visitors/devices. The static demo also disables server-backed file uploads.

The full authentication, database-backed workspace, task and comment flows remain available when running the full-stack application locally.

## Demo limitations

Tessela is an internship learning/showcase project. It is not a production collaboration service. Do not use the public static demo for real team data, credentials or confidential project content.
