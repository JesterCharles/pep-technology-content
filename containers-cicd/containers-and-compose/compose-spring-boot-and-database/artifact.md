# Compose: the Spring Boot service and its database

## Objectives

- Write a compose.yaml with a Spring Boot service built from its Dockerfile and a PostgreSQL service whose data lives in a named volume
- Give the service its datasource URL, username and password through environment variables, with the password kept out of the file
- Start, inspect and stop the stack with docker compose up -d, ps and down, and say what down -v also removes

## Teaching

Each entry under `services` becomes a container. Inside a container, `localhost` is that container itself, so the API reaches the database by its service name and container port.

`SPRING_DATASOURCE_URL` sets `spring.datasource.url`, as in the Spring Boot configuration topic. `${STORE_PASSWORD}` is filled from an untracked `.env` file beside `compose.yaml`.

Worked example: another stack, whose database service is `store`.

```
services:  app:    build: ./app       # uses ./app/Dockerfile    environment:      SPRING_DATASOURCE_URL: jdbc:postgresql://store:5432/stock      SPRING_DATASOURCE_USERNAME: clerk      SPRING_DATASOURCE_PASSWORD: ${STORE_PASSWORD}  store:    image: postgres:18  # a ready-made image    environment:      POSTGRES_DB: stock      POSTGRES_USER: clerk      POSTGRES_PASSWORD: ${STORE_PASSWORD}    volumes:      - storedata:/var/lib/postgresqlvolumes:              # declares named volumes  storedata:
```

Run these from the folder that holds `compose.yaml`. They differ in what happens to the named volume.

| Command | What it does | Named volume |
| --- | --- | --- |
| `docker compose up -d` | Builds missing images, creates the network, volume and containers, and starts them in the background | Created, or reused |
| `docker compose ps` | Shows each container's state | Unchanged |
| `docker compose down` | Takes the stack's containers and network away | Kept, with its data |
| `docker compose down -v` | Same, and wipes named volumes | Deleted: the data is gone |
| `docker volume ls` | Lists the volumes that still exist | Unchanged |

A Flyway migration failed halfway, so a teammate needs an empty local database to rerun it from scratch. Your stack is running, and its rows live in the named volume `pgdata`.

## Model

Project shop: what Compose has created (simulated)

### Containers

- None yet

### Network and volume

- None yet

Nothing created yet.

## Recap

- The API reaches PostgreSQL by service name and container port: `db:5432`.
- The password comes from the untracked `.env`; the data lives in a declared named volume.
- Data survives `down`; `down -v` wipes it, and the next `up` starts empty.

## Cheat sheet

Where to look: the example's URL: it names the database service `store` and the database `stock` that its `POSTGRES_DB` creates.

Next step: Your database service is `db`; read its `POSTGRES_DB` and `POSTGRES_USER` lines for the database name and user to reuse.

Another hint Hint 2 of 2 for Activity 2

Where to look: the Problems tab; each Problem names the line to change.

Next step: Fix the first Problem only, run the checks again and repeat. A Problem about the volume usually means the top-level `volumes:` key is still missing.

Where to look: the output of your last `docker volume ls`: is `shop_pgdata` listed? Compose prefixes names with the project folder, `shop`, so your `pgdata` is listed as `shop_pgdata`.

Next step: Each check reads the volume list right after a take-down. Run that take-down command, then `docker volume ls` straight after it.

Where to look: the Named volume column in the reading of Activity 3.

Next step: Pick the take-down that removes named volumes too. After the next `up -d`, the Volume line says `Created` for an empty database and `Found` when the old rows are back.

### Quick reference

Close

### Cheat sheet

| Syntax or command | What it does | Example |
| --- | --- | --- |
| name`:` under `services:` | Each entry becomes a container; its name is also its host name | `web:` |
| `build:` folder | Builds the service from the Dockerfile in that folder | `build: ./web` |
| `image:` name`:`tag | Uses a ready-made image | `image: redis:8` |
| `ports:` `- "127.0.0.1:`host`:`container`"` | Publishes a port on this machine only | `- "127.0.0.1:3000:3000"` |
| `environment:` KEY`:` value | Sets environment variables in the container | `LOG_LEVEL: debug` |
| `${`NAME`}` | Filled from `.env` when Compose reads the file | `API_KEY: ${API_KEY}` |
| `volumes:` `-`name`:`path | Mounts a named volume at a path in the container | `- cache:/data` |
| Top-level `volumes:` name`:` | Declares a named volume | `cache:` |
| `docker compose up -d` | Creates and starts the stack in the background | `docker compose up -d` |
| `docker compose ps` | Shows each container's state | `docker compose ps` |
| `docker compose down` | Containers and network go; volumes stay | `docker compose down` |
| `docker compose down -v` | Also removes named volumes and their data | `docker compose down -v` |
| `docker volume ls` | Lists volumes, prefixed with the project folder | `docker volume ls` |

Indent with spaces, never tabs. The practice `.env` (in `.gitignore`) sets `DB_PASSWORD=dev-only-1`, a disposable local value. Versions shown: Docker Compose 5.6 (the `docker compose` plugin), Docker Engine 29, PostgreSQL 18, Spring Boot 4.1.

## Static interaction alternatives

### predict

Question: a stack with an API and PostgreSQL storing data in a named volume; you run docker compose down, then docker compose up -d. Are the database rows still there? Answer: yes: named volumes outlive down, and PostgreSQL finds its rows again. down -v would delete them; the data lives in the database volume, not the API container; rebuilding images does not matter.

### terminal

Editor activity: complete compose.yaml. Given: service api with build ./backend and ports "127.0.0.1:8080:8080"; service db with image postgres:18 and environment POSTGRES_DB shop and POSTGRES_USER shop. Under four TODO comments: give api its datasource URL, username and the password from .env; give db the same password from .env; keep db's data in a named volume; declare that volume at the top level. In the editor, Tab indents by two spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.

### terminal

Terminal activity in the shop folder, with the compose.yaml from Activity 2 and nothing created yet. The terminal runs docker compose up -d, ps, down, down -v and docker volume ls. Task: before you reset a shared dev database, see which take-down keeps its data and which deletes it. Checklist: the stack is up and listed with ps; after down, the volume is still listed; after down -v, the volume is gone.

### terminal

Terminal activity in the shop folder: the stack is running, and its rows live in volume shop_pgdata. The terminal runs docker compose up -d, ps, down, down -v and docker volume ls. Task: reset the stack so PostgreSQL starts with no rows, then bring it back up for your teammate. Checklist: the stack and its data volume are removed; the stack starts on a new, empty volume; both services are listed as Up.
