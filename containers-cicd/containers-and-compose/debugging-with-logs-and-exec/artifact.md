# Debugging with logs and exec

## Objectives

- Read why a container stopped with docker compose ps -a and docker compose logs SERVICE
- Check a setting inside a running container with docker compose exec SERVICE printenv NAME, without printing a password
- Choose logs, exec or ps as the first check for a symptom

## Teaching

Four forms cover most investigations:

| Command | What it shows |
| --- | --- |
| `docker compose ps` | Running containers only |
| `docker compose ps -a` | Exited containers too, with their exit codes |
| `docker compose logs SERVICE` | What that service printed, even after it exited; the last lines usually name the error |
| `docker compose logs -f SERVICE` | The same, then keeps following new lines until Ctrl+C |

`docker compose exec SERVICE COMMAND` runs a command inside that service's running container, for example `printenv NAME` to see the value a setting really has.

An exited container cannot run commands: use logs for it. Print one named variable rather than the whole environment, so passwords stay off your screen.

The first check depends on what you already know about the container:

| Symptom | First check | Why |
| --- | --- | --- |
| It stopped | `logs` | It cannot run commands, but it keeps its output |
| It runs but behaves wrongly | `exec` | Print the value it really has |
| You cannot connect to it | `ps` | Is it Up, and is a host port listed under PORTS? |

A teammate fixed the user mismatch in `compose.yaml` and recreated the stack on an empty volume. Ten minutes later the API stops answering again.

## Model

The shop stack right now (simulated)

### api

State unknown

### db

Running (healthy)

Findings: none yet.

## Recap

- `docker compose ps -a` shows state and exit codes, including exited containers.
- `docker compose logs SERVICE` shows why it failed; `-f` follows new lines.
- `docker compose exec SERVICE COMMAND` checks inside a running container.
- Exited: logs. Wrong setting: exec. Unreachable: ps.

## Cheat sheet

Where to look: The STATUS column: `Exited (1)` means the container stopped with an error.

Next step: A stopped container keeps what it printed. Ask Compose for the output of the one service named `api`.

Where to look: The form `docker compose exec SERVICE COMMAND` in the reading.

Next step: Use `printenv` with one variable name as the command, and the service that is still running.

Where to look: Each report: do you know whether that container is running?

Next step: An exited container cannot run commands but keeps its output; a running one can run commands. If you cannot tell whether it runs, find that out first.

Where to look: The last lines of the API's output: they name what PostgreSQL refused.

Next step: Print that one setting inside the service that is still running.

### Quick reference

Close

### Cheat sheet

| Command or option | What it does |
| --- | --- |
| `docker compose ps -a` | All containers with state and exit codes |
| `docker compose logs SERVICE` | Output of one service |
| `docker compose logs -f --tail 50 SERVICE` | Last 50 lines, then follow |
| `docker compose exec SERVICE printenv NAME` | One value inside a running container |
| `podman logs`, `podman exec` | The same checks with Podman |

Log lines and errors here are simulated and shortened; real Spring Boot and PostgreSQL logs are longer.

## Static interaction alternatives

### predict

Question: your stack has two services, api and db. After docker compose up -d the API does not answer, and docker compose ps lists only the db container. What is the API container's most likely state? Answer: it started and then exited; ps lists only running containers, and ps -a would list it as Exited. Other options: running but hidden from ps; never created by Compose; removed by --rm.

### terminal

Terminal activity in the shop folder of a Compose stack with services api and db. The API does not answer. The terminal runs docker compose ps, ps -a, logs SERVICE and exec. Task: find the API container state, then the reason it stopped. Checklist: the exited API is found in a full listing; the reason is found in the API output.

### terminal

Terminal activity in the shop folder: the API has exited and the db service is running. The terminal runs docker compose ps, ps -a, logs SERVICE and exec SERVICE printenv NAME. Task: find which user the database expects, without printing any password. Checklist: see exec refuse the exited API; read POSTGRES_USER inside db.

### explore

Activity: choose the first check, logs, exec or ps, for each of three bug reports. The reports: mailer stops with Exited (2) seconds after it starts; the running api saves orders to the wrong database; a teammate's curl localhost:9090 to the admin page gets Connection refused. The table in the reading lists the first check for each kind of symptom.

### terminal

Terminal activity in the shop folder: a teammate recreated the stack on an empty volume and the API stopped answering again. The terminal runs docker compose ps, ps -a, logs SERVICE and exec SERVICE printenv NAME. Task: find why the API stopped again and confirm the cause inside the database, without printing any password. Checklist: the API state is found; the reason it stopped is found in its output; the database setting behind it is printed from inside db.
