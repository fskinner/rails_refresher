# rails_refresher

Rails API + React study app. See `docs/rfc/0001-bootstrap-rails-react-study-app.md`.

## Setup

- Ruby 4.0.10, Node, Postgres 17 (`brew install postgresql@17 && brew services start postgresql@17`)
- Postgres is keg-only: `brew link postgresql@17 --force` (or add `/opt/homebrew/opt/postgresql@17/bin` to `PATH`)
- Enable hooks: `git config core.hooksPath .githooks` (blocks secrets/generated files; pre-commit lints and typechecks staged areas; commit-msg runs rspec, vitest, skipped for `Red:` commits)
- Prune deleted remote branches on fetch: `git config fetch.prune true`
- `cd api && bundle install && bin/rails db:create`
- `cd client && npm install`

## Run

- API (:3000): `cd api && bin/rails s`
- Client (:5173, proxies `/api` to :3000): `cd client && npm run dev`
- Agents: start servers as background tasks, stop by task id (no broad `pkill`)

## Test

- API: `cd api && bundle exec rspec`
- Client: `cd client && npm test`
- Client build: `cd client && npm run build`
