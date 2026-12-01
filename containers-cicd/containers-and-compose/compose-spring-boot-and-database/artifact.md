# Compose: the Spring Boot service and its database

## Objectives

- Write a compose.yaml with a Spring Boot service built from its Dockerfile and a PostgreSQL service whose data lives in a named volume
- Give the Spring Boot service its datasource URL, username and password through environment variables in compose.yaml, with the password kept out of the file
- Start, inspect and stop the stack with docker compose up -d, ps and down, and state what down -v removes in addition

## Teaching

### Guess what `down` does to your data

This has not been taught yet, so guess. Docker Compose runs several containers from one file, `compose.yaml`.

Your stack runs the Spring Boot API and PostgreSQL, which keeps its rows in a named volume, `pgdata`. `down` stops and removes the stack; `up -d` starts it again in the background.

### Activity checks

In progress

You commit to one guess and say how sure you are.

### Write the Compose file for the API and database

Each entry under `services` becomes a container. Inside a container, `localhost` is that container itself, so the API reaches the database by its service name and container port. `SPRING_DATASOURCE_URL` sets `spring.datasource.url`, as in the Spring Boot configuration topic. `${STORE_PASSWORD}` is filled from an untracked `.env` file beside `compose.yaml`.

A complete example for another stack, whose database service is `store`:

```
services:
  app:
    build: ./app       # uses ./app/Dockerfile
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://store:5432/stock
      SPRING_DATASOURCE_USERNAME: clerk
      SPRING_DATASOURCE_PASSWORD: ${STORE_PASSWORD}
  store:
    image: postgres:18  # a ready-made image
    environment:
      POSTGRES_DB: stock
      POSTGRES_USER: clerk
      POSTGRES_PASSWORD: ${STORE_PASSWORD}
    volumes:
      - storedata:/var/lib/postgresql
volumes:              # declares named volumes
  storedata:
```

### On the job

Decision: Does this value belong in `compose.yaml` or in `.env`?

Use it when: It is a password or differs per machine: write `${NAME}` and keep the value in the untracked `.env`.

→ Choose something else when: It is shared and not secret, such as the URL; write it into `compose.yaml` so the team reviews it.

At work: A reviewer of your first Compose pull request flags a password typed into `compose.yaml`.

In interviews: You may be asked how you keep database credentials out of the repository when using Compose.

### Activity checks

In progress

- `compose.yaml` passes every check

### Start, stop and reset the stack

- `docker compose up -d` builds missing images, creates a network, the volume and the containers, and starts them in the background.
- `docker compose ps` lists the stack's containers.
- `docker compose down` stops and removes the containers and network. Named volumes stay, so the data stays.
- `docker compose down -v` also removes the named volumes: the data is gone.
- `docker volume ls` lists the volumes that still exist.

### Activity checks

In progress

- Stack up and listed with `ps`
- After `down`: volume still listed
- After `down -v`: volume gone

### Give a teammate an empty database

The Flyway migration failed halfway; the rows live in the named volume `pgdata`. Reviewers check this, so nobody deletes data still needed.

### Activity checks

In progress

You choose the commands and say how sure you are.

## Model

Project shop: what Compose creates (simulated)

### Containers

- None yet

### Network and volume

- None yet

Nothing created yet.

## Recap

- The API reaches PostgreSQL by service name: `db:5432`.
- The password comes from `.env` as `${DB_PASSWORD}`; data lives in a declared named volume.
- `down` keeps named volumes; `down -v` deletes them.

## Cheat sheet

Where to look: the example's URL: it names the database service `store` and the database `stock` that its `POSTGRES_DB` creates.

Next step: Your database service is `db`; read its `POSTGRES_DB` and `POSTGRES_USER` lines for the database name and user to reuse.

Another hint Hint 2 of 2 for Activity 2

Where to look: the Problems tab; each Problem names the line to change.

Next step: Fix the first Problem only, run the checks again and repeat. A Problem about the volume usually means the top-level `volumes:` key is still missing.

Where to look: the output of your last `docker volume ls`: is `shop_pgdata` listed? Compose prefixes names with the project folder, `shop`, so your `pgdata` is listed as `shop_pgdata`.

Next step: Each check reads the volume list right after a take-down. Run that take-down command, then `docker volume ls` straight after it.

```
services:
  api:
    build: ./backend
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
      SPRING_DATASOURCE_USERNAME: shop
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
  db:
    image: postgres:18
    environment:
      POSTGRES_DB: shop
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql
volumes:
  pgdata:
```

`.env` (in `.gitignore`): `DB_PASSWORD=dev-only-1`, a disposable local value.

## Sources

Re-checked against these live official sources on 1 December 2026. Versions shown: Docker Compose 5.6 (the docker compose plugin), Docker Engine 29, PostgreSQL 18, Spring Boot 4.1. The project folder is called shop, so names start with shop. Output is simulated and shortened.

- Docker Docs: Docker Compose overview
- Compose file reference: services (build, image, ports, environment, volumes)
- Compose file reference: top-level volumes
- Docker Docs: Set environment variables in containers (interpolation, .env)
- Docker CLI reference: docker compose up
- Docker CLI reference: docker compose down (-v)
- Docker Docs: Manage secrets securely in Docker Compose
- Compose Specification
- Spring Boot reference: Externalized configuration (environment variables)
- Docker Hub: postgres official image (POSTGRES_PASSWORD, POSTGRES_USER, POSTGRES_DB)

## Static interaction alternatives

### predict

Prediction (practice, not scored): a stack with an API and PostgreSQL storing data in a named volume; docker compose down, then docker compose up -d. Answer: yes, the rows are still there, because down removes containers and the network but keeps named volumes. down -v would delete them; the data lives in the database volume, not the API container; rebuilding images does not matter.

### terminal

Editor activity: complete compose.yaml. api: build ./backend, ports "127.0.0.1:8080:8080", environment SPRING_DATASOURCE_URL jdbc:postgresql://db:5432/shop (db is the database service name, 5432 its container port, shop the database POSTGRES_DB creates; localhost would be the api container itself), SPRING_DATASOURCE_USERNAME shop, SPRING_DATASOURCE_PASSWORD ${DB_PASSWORD}. db: image postgres:18, POSTGRES_DB shop, POSTGRES_USER shop, POSTGRES_PASSWORD ${DB_PASSWORD}, volumes pgdata:/var/lib/postgresql. Top level: volumes: pgdata:. A literal password, a localhost URL or a missing volume declaration fail the checks.

### terminal

Terminal activity in the shop folder: docker compose up -d builds the api image, creates network shop_default, volume shop_pgdata and containers shop-db-1 and shop-api-1, and starts them. docker compose ps lists both as Up. docker compose down removes the containers and the network; docker volume ls still lists shop_pgdata. docker compose down -v also removes the volume; docker volume ls no longer lists it.

### mcq

Apply question: to get an empty database, run docker compose down -v, then docker compose up -d. -v removes the named volume pgdata, so PostgreSQL starts empty. Plain down keeps the volume; up -d twice changes nothing; ps only lists. Retry: the single command that deletes the pgdata volume is docker compose down -v.
