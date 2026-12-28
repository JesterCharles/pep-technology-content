# Adding the FastAPI service and its database to Compose

## Objectives

- Add a FastAPI service built from its own Dockerfile and its own database service to the existing compose.yaml
- Configure the FastAPI service’s database URL with environment variables that name its own database service
- Explain why the server inside the container must listen on 0.0.0.0 rather than 127.0.0.1 for a published or service-to-service port to work

## Teaching

Each service is built from its own Dockerfile, and its database is a second Compose service. A complete example for a different service, `notifier`:

```
services:  notifier:    build: ./notifier    environment:      DATABASE_URL: postgresql://mail:${MAIL_PW}@notifier-db:5432/mail  notifier-db:    image: postgres:18    environment:      POSTGRES_DB: mail      POSTGRES_USER: mail      POSTGRES_PASSWORD: ${MAIL_PW}    volumes:      - notifier-data:/var/lib/postgresqlvolumes:  notifier-data:
```

The URL host is its own database’s service name. `${...}` reads a disposable local value from an untracked `.env`; that is wiring, not secret protection.

`127.0.0.1` accepts connections only from inside the same container. `0.0.0.0` accepts them on every network address.

| Command | Listens on |
| --- | --- |
| `fastapi dev` | `127.0.0.1` |
| `fastapi run` | `0.0.0.0` |

A FastAPI image starts with `fastapi run`:

```
CMD ["fastapi", "run", "app/main.py", "--port", "8000"]
```

Do not confuse this with `127.0.0.1:8000:8000` under `ports`. That limits which laptop addresses are published. The bind address inside the container is a separate setting.

A teammate changed how `reports` starts, and now its logs show:

`connection to server at "localhost" (127.0.0.1), port 5432 failed: Connection refused`

`api`’s calls to `http://reports:8000` are refused too. A teammate added a `command:` line to `reports`.

## Recap

- A new service gets its own `build`, its own database service and its own named volume.
- Its database URL names its own database service, with passwords from `${...}`.
- A server in a container must listen on `0.0.0.0` for other containers or a published port to reach it.

## Cheat sheet

Where to act: Start under the first TODO, indented like the other keys in that service.

Next step: Copy the shape of the notifier example, then change every name that belongs to that other service.

Another hint Hint 2 of 2 for Activity 2

Where to act: Look at the host part of `DATABASE_URL`.

Next step: Inside a container, ask which name reaches the other container that holds this service’s data.

Where to act: Set the Caller to the `api` service first.

Next step: That call arrives from another container, so ask which listening address accepts it.

Where to act: Read each TODO and the line under it.

Next step: One line changes how the server starts; the other changes which host the URL names.

Optional time: about 4 minutes

Success criteria: Go back to your file in Activity 2, which has both services. Add a health check to `reports-db`, and make `reports` wait for it with `depends_on` and `condition: service_healthy`, using what you learned in the health-check topic.

### Quick reference

Close

### Cheat sheet

| Setting | Means | Example |
| --- | --- | --- |
| `build:` folder | Builds the service from the Dockerfile in that folder | `build: ./web` |
| Host in a database URL | The database’s service name in the same file | `@orders-db:5432/orders` |
| `${`NAME`}` | Filled from `.env` when Compose reads the file | `API_KEY: ${API_KEY}` |
| `volumes:` `-`name`:`path | Mounts a named volume at a path in the container | `- cache:/data` |
| Top-level `volumes:` | Declares each named volume once | `cache:` |
| `ports:` `- "127.0.0.1:`host`:`container`"` | Publishes a container port on that laptop address | `- "127.0.0.1:3000:3000"` |

Indent with spaces, never tabs. PostgreSQL 18 images keep their data under `/var/lib/postgresql`. Versions shown: Docker Compose 5.6, PostgreSQL 18, FastAPI CLI.

## Static interaction alternatives

### predict

Question: a server in a container listens on 127.0.0.1:8000 and the Compose file publishes it with ports 127.0.0.1:8000:8000. You run curl http://127.0.0.1:8000 on your laptop. What does it get? Answer: it fails, because the server accepts only callers inside its container. A response only with sudo, a normal response because both sides say 127.0.0.1, and a response from whichever service is listed first are all wrong.

### terminal

Editor activity: complete compose.yaml. Given: services api and db, and reports built from ./reports with an empty environment; reports-db with image postgres:18; a top-level volumes key with pgdata. Under four TODO comments: point DATABASE_URL at reports' own database; keep reports-db's data in its own named volume; give reports-db the database and user reports with the password from .env; declare that volume. In the editor, Tab indents by two spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.

### explore

State finder: choose what the server listens on (127.0.0.1 or 0.0.0.0) and who calls (a shell inside reports, curl on your laptop, or the api service). A result box says whether the call connects. Find the setting where the api service gets an answer.

### terminal

Editor activity: fix the reports service in compose.yaml. Given: reports built from ./reports, started with the command fastapi dev app/main.py --port 8000, with a DATABASE_URL whose host is localhost; api, db and reports-db are unchanged and not shown. Under two TODO comments: fix how reports starts so api's calls are not refused; reach reports' own database from this container. In the editor, Tab indents by two spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.
