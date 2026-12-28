# depends\_on with health checks

## Objectives

- Explain that depends\_on on its own only orders container start and does not wait until the dependency is ready
- Add a healthcheck to the database service and depends\_on with condition: service\_healthy to the service that needs it
- Read the health state in docker compose ps output to tell a starting, healthy and unhealthy service apart

## Teaching

`depends_on: [db]` makes Compose create and start `db` before `api`. It waits only until the `db` container is running.

PostgreSQL then needs a few seconds to initialise before it accepts connections. An API that connects at start-up can hit a refused connection and exit. A `healthcheck` on `db` plus `condition: service_healthy` makes Compose wait instead.

A `healthcheck` runs a test command inside the container, and `depends_on` with a `condition` makes Compose wait until the service it names is healthy. In the list form, `CMD` takes the program and each argument as separate items; `CMD-SHELL` takes one string that the container's shell splits. Write `$$` before a variable so the container, not Compose, expands it.

Worked example: `worker` waits for the database service `store`.

```
services:  worker:    depends_on:      store:        condition: service_healthy  store:    image: postgres:18    environment:      POSTGRES_USER: clerk      POSTGRES_DB: stock    healthcheck:      test: ["CMD-SHELL", "pg_isready -U clerk -d stock"]
```

| STATUS shows | Meaning |
| --- | --- |
| `(health: starting)` | No check has passed yet |
| `(healthy)` | The last check passed |
| `(unhealthy)` | `retries` checks failed in a row; Compose gives up on services that wait for it |

Only `(healthy)` satisfies `condition: service_healthy`.

A teammate added a health check so the new import worker waits for the database, but CI still fails now and then. `docker compose ps` lists the database as unhealthy, though PostgreSQL itself is fine.

## Model

Start-up timeline after docker compose up (simulated)

Not started yet.

Configuration: not chosen.

## Recap

- `depends_on` alone orders start; it does not wait for ready.
- Add a `healthcheck` to `db` and `condition: service_healthy` to the service that needs it.
- `ps` shows `health: starting`, `healthy` or `unhealthy`.

## Cheat sheet

Where to look: The timeline lines for `db`: at which second is PostgreSQL ready to accept connections?

Next step: Compare that second with the second `api` starts in each run, and look at what `api` logs right after it starts.

Where to look: The worked example's `test` line: it names the user and database the container already has.

Next step: `db` sets the same two values; use them in your test, and name `db` in `depends_on` with a condition on its health.

Where to look: The words in brackets after `Up` on each line.

Next step: For each line, ask whether a check has passed yet, and whether checks kept failing after that.

Where to look: The Problems tab, then the line under each `TODO`.

Next step: Ask how Compose splits the test into arguments, and what the short `depends_on` form waits for.

### Quick reference

Close

### Cheat sheet

| Syntax or command | What it does | Example |
| --- | --- | --- |
| `depends_on: [`svc`]` | Starts svc first; waits only until it is running | `depends_on: [cache]` |
| `condition:` state | Under a `depends_on` entry: what Compose waits for. States: `service_started`, `service_healthy`, `service_completed_successfully` | `condition: service_completed_successfully` |
| `test: ["CMD",`prog`,`arg`]` | Runs the program directly; each list item is one argument | `test: ["CMD", "redis-cli", "ping"]` |
| `test: ["CMD-SHELL", "`cmd args`"]` | Runs one string through the container's shell | `test: ["CMD-SHELL", "redis-cli ping"]` |
| `interval`, `retries`, `start_period` | Time between checks, failures in a row before unhealthy, and a grace period at start | `interval: 10s` |
| `$$`VAR | Keeps Compose from filling the variable, so the container does | `echo $$HOSTNAME` |
| `(health: starting)` | In `docker compose ps`: no check has passed yet | `web-1 Up 9 seconds (health: starting)` |
| `(healthy)` | The last check passed | `web-1 Up 40 seconds (healthy)` |
| `(unhealthy)` | `retries` checks failed in a row; the container still runs | `web-1 Up 2 minutes (unhealthy)` |

Versions shown: Docker Compose 5.6, PostgreSQL 18, Spring Boot 4.1. Timings and log lines are simulated and shortened.

## Static interaction alternatives

### predict

Question: api connects to PostgreSQL as it starts, and its only start rule is depends_on: [db]. What happens on a fresh docker compose up -d? Answer: api sometimes exits with Connection refused, because depends_on alone waits only until the db container is running, and PostgreSQL may still be initialising. Not always connecting; Compose does not require a health check; without one it cannot know when db is ready.

### explore

Activity: compare two start-ups. Choose depends_on: [db] or a health check with service_healthy, then run docker compose up -d. The timeline shows when db and api start and what api logs. Checklist: start with plain depends_on; start with a health check and service_healthy.

### terminal

Editor activity: complete compose.yaml so the API does not start before PostgreSQL accepts connections. Given: service api with build ./backend and a TODO comment; service db with image postgres:18, POSTGRES_DB shop, POSTGRES_USER shop, POSTGRES_PASSWORD from DB_PASSWORD, and a TODO comment at its end. Checklist: db reports its health with pg_isready; api starts only once db is healthy.

### explore

Activity: for each docker compose ps line of db, choose what Compose does with api, which waits for a healthy db. Lines: shop-db-1 Up 3 seconds (health: starting); shop-db-1 Up 25 seconds (healthy); shop-db-1 Up 70 seconds (unhealthy). Options for each: api starts now; api keeps waiting; up stops with an error.

### terminal

Editor activity: fix a teammate's compose.yaml. Given: service worker with build ./worker and depends_on: [db], with a TODO comment; service db with image postgres:18, POSTGRES_DB shop, POSTGRES_USER shop, POSTGRES_PASSWORD from DB_PASSWORD, and a healthcheck whose test is a CMD list with one item, with interval 10s, retries 5 and a TODO comment. docker compose ps lists db as unhealthy. Checklist: db's health test can pass; worker starts only once db is healthy.
