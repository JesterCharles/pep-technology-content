# depends\_on with health checks

## Objectives

- Explain that depends\_on on its own only orders container start and does not wait until the dependency is ready
- Add a healthcheck to the database service and depends\_on with condition: service\_healthy to the service that needs it
- Read the health state in docker compose ps output to tell a starting, healthy and unhealthy service apart

## Teaching

### Guess when Compose starts the API

This has not been taught yet, so guess. In `compose.yaml`, `depends_on` lists the services a service needs; here `api` lists `db`, PostgreSQL. No health check (a readiness test) is set.

### Activity checks

In progress

You commit to one guess and say how sure you are.

### Compare two start-up timelines

`depends_on: [db]` makes Compose create and start `db` before `api`. It waits only until the db container is running.

PostgreSQL then needs a few seconds to initialise before it accepts connections. An API that connects at startup can hit a refused connection and exit. A `healthcheck` on `db` plus `condition: service_healthy` makes Compose wait instead.

### Activity checks

In progress

- Plain `depends_on`: see the API fail
- `service_healthy`: see the API wait and start

### Write `healthcheck` and `depends_on`

A `healthcheck` runs a test command inside the container. For PostgreSQL, `pg_isready` exits 0 once the server accepts connections.

Then `depends_on` with `condition: service_healthy` makes Compose wait until `db` is healthy before starting `api`. Write `$$` in the test so the container, not Compose, expands the variable. `CMD-SHELL` runs the test through the container's shell, which fills in the variables.

A complete example for another stack, where `worker` waits for the database service `store`:

```
services:
  worker:
    depends_on:
      store:
        condition: service_healthy
  store:
    image: postgres:18
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      retries: 5
```

### On the job

Decision: Is plain `depends_on` enough, or must this service wait for healthy?

Use it when: It connects at start-up to a dependency that needs time to get ready, such as a database.

→ Choose something else when: The dependency only has to exist first, or the app retries its connection; plain `depends_on: [db]` is enough.

At work: A CI job that runs `docker compose up` fails now and then with `Connection refused` at API start-up.

In interviews: You may be asked what `depends_on` guarantees about start order and what it does not.

### Activity checks

In progress

- `compose.yaml` passes every check

### Read health in `docker compose ps`

With a healthcheck, `docker compose ps` adds a state to STATUS: `(health: starting)` until a check passes, `(healthy)` after one passes, `(unhealthy)` after `retries` failures in a row.

### Activity checks

In progress

- All three states correct

### Explain an unhealthy-dependency failure

With this page's health check and `service_healthy`, `docker compose up -d` waited a minute, then stopped with:

`dependency failed to start: container shop-db-1 is unhealthy`

### Activity checks

In progress

You choose what the message means and say how sure you are.

## Model

Startup timeline after docker compose up (simulated)

Not started yet.

Configuration: not chosen.

## Recap

- `depends_on` alone orders start; it does not wait for ready.
- Add a `healthcheck` to `db` and `condition: service_healthy` to the service that needs it.
- `ps` shows `health: starting`, `healthy` or `unhealthy`.

## Cheat sheet

Where to look: the timeline lines for `db`: at which second is PostgreSQL ready to accept connections?

Next step: Compare that second with the second `api` starts in each run, and look at what `api` logs right after it starts.

Where to look: the example's `test` line: it names the user and database through variables the database container already has.

Next step: Your `db` sets the same two variables; keep the two dollar signs so the container, not Compose, fills them in.

Another hint Hint 2 of 2 for Activity 3

Where to look: the Problems tab; each Problem names the line to change.

Next step: If it mentions the short form, write `depends_on` as a map: `db:` one level in, and `condition:` one level deeper.

Where to look: the words in brackets after `Up` on each line.

Next step: For each line, ask whether a check has passed yet, and whether checks kept failing after that.

```
services:
  api:
    build: ./backend
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s
```

## Sources

Re-checked against these live official sources on 1 December 2026. Versions shown: Docker Compose 5.6, PostgreSQL 18, Spring Boot 4.1. Timings and log lines are simulated and shortened.

- Docker Docs: Control startup and shutdown order in Compose
- Compose file reference: depends_on and healthcheck
- Dockerfile reference: HEALTHCHECK (starting, healthy, unhealthy)
- Docker CLI reference: docker compose ps
- PostgreSQL documentation: pg_isready (exit status 0 when accepting connections)
- Spring Boot reference: Actuator endpoints (health)

## Static interaction alternatives

### predict

Prediction (practice, not scored): api has depends_on: [db] and no healthcheck. Answer: Compose starts api as soon as the db container is running, not when PostgreSQL is ready. Without a healthcheck it has no way to know readiness; there is no fixed wait; and depends_on does order the start, so not in parallel.

### explore

Activity: compare startup timelines. Plain depends_on: db container starts at 0 s; api starts at 1 s while PostgreSQL is still initialising; the API logs Connection to db:5432 refused and exits with code 1. With a pg_isready healthcheck and condition: service_healthy: db starts at 0 s with health: starting; the check passes at about 6 s and db is healthy; only then api starts and connects.

### terminal

Editor activity: complete compose.yaml. db healthcheck test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"] with interval 10s, timeout 5s, retries 5, start_period 30s. api depends_on: db: condition: service_healthy. A single $ lets Compose fill the variable from your machine; service_started does not wait for healthy; the short form depends_on: [db] only waits for running.

### explore

Activity: read docker compose ps STATUS. Up 4 seconds (health: starting): no check has passed yet. Up 41 seconds (healthy): a check passed. Up 3 minutes (unhealthy): the check failed retries times in a row; the container still runs.

### mcq

Apply question: docker compose up -d fails with dependency failed to start: container shop-db-1 is unhealthy. Answer: the db healthcheck kept failing, so Compose never started api, which waits for service_healthy. It is not a build failure, depends_on is present (that is why it waited), and the API never started. Retry: check docker compose ps for db health and then the db logs; removing the healthcheck hides the problem; ports do not affect the check.
