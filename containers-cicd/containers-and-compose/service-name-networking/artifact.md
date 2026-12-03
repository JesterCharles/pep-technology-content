# Service-name networking: why localhost fails between containers

## Objectives

- Explain why localhost inside a container refers to that container itself, not to the host or to another service
- Choose the connection URL that reaches another Compose service by its service name and container port
- Tell the published host port used from a browser on the host apart from the container port one service uses to reach another

## Teaching

Each container has its own network stack. Inside the `api` container, `localhost` means `api` itself, not your laptop.

Compose puts every service on one network, `shop_default`, and registers each service name there, so `api` reaches the database as `db`.

In a mapping `HOST:CONTAINER`, the left number faces your laptop and the right one faces the network. Here `db` publishes `"127.0.0.1:5433:5432"` and `api` publishes `"127.0.0.1:8080:8080"`.

| Who calls | Uses | Form |
| --- | --- | --- |
| Browser or tool on the laptop | The published host port | `localhost:HOST_PORT` |
| Another service in the stack | Service name and container port | `SERVICE_NAME:CONTAINER_PORT` |
| A container calling itself | Its own port | `localhost:CONTAINER_PORT` |

Another project on the team's laptops now uses 8080 and 5433, so a pull request moves the API to host port 9090 and the database to 6543. Inside their containers, the API still listens on 8080 and PostgreSQL on 5432.

## Model

Your laptop and the shop_default network (simulated)

### Laptop (host)

- `localhost:8080` to api
- `localhost:5433` to db

### Network shop_default

- `api`: its own localhost, listens on 8080
- `db`: its own localhost, listens on 5432

No connection tried yet.

## Recap

- Inside a container, `localhost` is that container.
- Services on one Compose network reach each other by service name and container port.
- Your laptop uses `localhost` and the published host port, such as `localhost:5433`.

## Cheat sheet

Where to look: The result line after each test: which container did the connection reach?

Next step: Only `db` runs PostgreSQL. Pick the address that names that service, with the port PostgreSQL listens on inside its container.

Where to look: The mapping `HOST:CONTAINER`: the left number belongs to the laptop, the right one to the container.

Next step: For each caller, first ask whether it runs on the laptop or inside the Compose network, then use the half of the mapping that side sees.

Where to look: Each `TODO` names a caller: is it on the laptop or inside the Compose network?

Next step: Use the half of the mapping that side sees, and remember which port each service listens on inside its container.

### Quick reference

Close

### Cheat sheet

| Syntax or command | What it does | Example |
| --- | --- | --- |
| `localhost:`HOST_PORT | From the laptop: the published host port | `localhost:5673` |
| SERVICE_NAME`:`CONTAINER_PORT | From another service: its name and container port | `queue:5672` |
| `localhost:`CONTAINER_PORT | A container calling itself | `localhost:5672` |
| `"HOST:CONTAINER"` under `ports:` | Left number for the laptop, right number for the container | `"127.0.0.1:3000:3000"` |

Versions shown: Docker Compose 5.6 and Docker Engine 29 on the project's default network. Connection results are simulated; real error text depends on the client (here the PostgreSQL JDBC driver).

## Static interaction alternatives

### predict

Question: the API and PostgreSQL run in one Compose stack as services api and db; the API datasource URL is jdbc:postgresql://localhost:5432/shop. What happens when the API starts? Answer: the connection is refused, because inside the api container localhost is api itself and nothing listens on 5432 there. Sharing a laptop does not share localhost; publishing a db port only helps the laptop; Compose never rewrites localhost.

### explore

Activity: connection tests from inside the api container. Four addresses can be tried: localhost:5432, localhost:8080, db:5432 and db:5433. Each test reports which container the connection reached or that it was refused. Checklist: see where localhost:5432 goes from api; reach PostgreSQL from api.

### explore

Activity: choose one address for each of three callers. A browser on your laptop opens the API: http://localhost:8080 or http://api:8080. The api container connects to PostgreSQL: jdbc:postgresql://localhost:5432/shop, jdbc:postgresql://db:5432/shop or jdbc:postgresql://db:5433/shop. A database tool on your laptop connects: localhost:5433 or db:5432. The mappings are api 127.0.0.1:8080:8080 and db 127.0.0.1:5433:5432.

### terminal

Editor activity: fix compose.yaml after a port change. Given: service api with build ./backend, a ports mapping, and SPRING_DATASOURCE_URL jdbc:postgresql://localhost:6543/shop; service db with image postgres:18 and a ports mapping; a TODO comment above each line to change. In their containers the API listens on 8080 and PostgreSQL on 5432. Checklist: a browser opens the API at localhost:9090; laptop tools reach PostgreSQL at localhost:6543; api still reaches PostgreSQL.
