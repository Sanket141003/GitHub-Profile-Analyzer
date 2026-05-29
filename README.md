# GitHub Profile Analyzer API

A backend service that analyzes GitHub user profiles using the GitHub public API and stores insights in a MySQL database.

## Tech Stack
- Node.js + Express.js
- MySQL (via `mysql2`)
- GitHub REST API
- Deployed on Railway

## Live API

**Base URL:** `https://github-profile-analyzer-production-15fd.up.railway.app`

**GitHub Repo:** `https://github.com/Sanket141003/GitHub-Profile-Analyzer`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/api/analyze/:username` | Fetch & store GitHub profile analysis |
| GET | `/api/profiles` | Get all stored profiles |
| GET | `/api/profiles/:username` | Get a single stored profile |
| DELETE | `/api/profiles/:username` | Delete a stored profile |

---

## Stored Insights

Each analyzed profile stores:
- Basic info: name, bio, avatar, location, company, blog, email, Twitter
- Stats: public repos, gists, followers, following
- Repo insights: top languages (top 5), total stars, total forks, average repo size
- Most recent repo, most starred repo
- Account creation date, last updated, analysis timestamp

---

## Local Setup

### Prerequisites
- Node.js v18+
- MySQL 8+

### Steps

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd github-profile-analyzer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your MySQL credentials and optionally a GitHub token.

4. Create the database:
   ```bash
   mysql -u root -p < schema.sql
   ```
   Or the app will auto-create the table on first run (database must exist).

5. Start the server:
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

6. The API will be available at `http://localhost:3000`

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `` |
| `DB_NAME` | Database name | `github_analyzer` |
| `GITHUB_TOKEN` | GitHub Personal Access Token (optional, increases rate limit from 60 to 5000 req/hr) | - |

---

## Example Usage

**Analyze a profile:**
```bash
curl -X POST http://localhost:3000/api/analyze/torvalds
```

**Get all profiles:**
```bash
curl http://localhost:3000/api/profiles
```

**Get a specific profile:**
```bash
curl http://localhost:3000/api/profiles/torvalds
```

---

## Postman Collection

Import `postman_collection.json` into Postman to test all endpoints. Update the `base_url` variable to point to your deployed URL.

---

## Database Schema

See `schema.sql` for the full schema. The app also auto-initializes the table on startup.
