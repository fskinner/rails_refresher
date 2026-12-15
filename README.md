# rails_refresher

Rails API + React study app. See `docs/rfc/0001-bootstrap-rails-react-study-app.md`.

## Setup

- Ruby 4.0.10, Node, Postgres 17 (`brew install postgresql@17 && brew services start postgresql@17`)
- `cd api && bundle install && bin/rails db:create`
- `cd client && npm install`

## Run

- API (:3000): `cd api && bin/rails s`
- Client (:5173, proxies `/api` to :3000): `cd client && npm run dev`

## Test

- API: `cd api && bundle exec rspec`
- Client: `cd client && npm test`
- Client build: `cd client && npm run build`
