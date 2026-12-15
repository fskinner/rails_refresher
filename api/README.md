# API

Rails API-only app. Ruby per `.ruby-version`, Postgres.

- Tests: `bin/rspec`. Lint: `bin/rubocop`. DB tasks: `bin/rails`. `bin/rspec` and `bin/rails` put Postgres 17 (`/opt/homebrew/opt/postgresql@17/bin`) on PATH; other Postgres tools need it exported by hand.
