# Ports, volumes and environment variables

## Objectives

- Choose between -p 127.0.0.1:HOST:CONTAINER (this machine only) and -p HOST:CONTAINER (every address) and say who can reach each
- Pick a named volume for data that must outlive the container and a bind mount for files you edit on your machine
- Pass configuration with -e and --env-file at run time instead of baking it into the image

## Teaching

`-p HOST:CONTAINER` forwards a port on your machine to a port inside the container, so `-p 8080:80` sends `localhost:8080` to nginx's port 80.

Without an address, Docker listens on every host address, so other machines on your network may reach it too. `-p 127.0.0.1:8080:80` listens only on loopback: this machine only, the safe choice for development. `docker rm -f NAME` stops and removes a container in one step, which frees its host port.

Worked example (some columns left out):

```
$ docker run -d --name api -p 127.0.0.1:9000:80 nginx:alpine$ docker psPORTS                    NAMES127.0.0.1:9000->80/tcp   api$ curl http://localhost:9000
```

Files written inside a container vanish when the container is removed, unless they live in a mount. These are the choices:

| Storage | Example | Who manages it | After `docker rm -f` |
| --- | --- | --- | --- |
| Named volume | `-v ordersdata:/var/lib/postgresql` | Docker | Kept |
| Bind mount | `-v ./public:/usr/share/nginx/html` | You: a folder on your machine | Kept (it is your folder) |
| Container layer (no `-v`) | Nothing to type | Docker, per container | Deleted |

`-e NAME=value` sets an environment variable in the container; `--env-file .env` reads many `NAME=value` lines from a file.

Do not write settings or passwords into the image with `ENV`: anyone with the image can read them, and changing one needs a rebuild. Keep `.env` out of Git and out of the image.

For example, `docker run --rm -e GREETING=hi alpine env` prints `GREETING=hi` among the container's variables. `alpine` is a tiny Linux image; `env` lists the environment, as in Linux foundations.

A security review flagged the front-end preview on your laptop: a teammate started it as `preview`, published on port 8080 on every address. Everyone's bookmarks still point to `localhost:8080`.

## Model

Your laptop and one container (simulated)

### Published ports

- None

### Who can connect

- Nobody yet: nothing is published

### Storage

- Only the container's own writable layer

### Environment

- Image defaults only

## Recap

- `-p 8080:80` listens on every host address; `-p 127.0.0.1:8080:80` on this machine only, the safe choice for development.
- Named volume for database data, bind mount for files you edit. Both survive removing the container.
- Pass configuration with `-e` or `--env-file`, never baked into the image.

## Cheat sheet

Where to look: The PORTS column in `docker ps`, or the error after your `docker run`.

Next step: `0.0.0.0` means every address. Remove that container with `docker rm -f web`, then put the loopback address in front of the host port.

Where to look: The table in the reading column: what survives `docker rm -f`, and who manages it.

Next step: For each kind of data ask two questions: must it outlive the container, and do you edit it yourself?

Where to look: The error line after your `docker run`.

Next step: Options go before the image name; everything after it is the command the container runs. Put `-e` or `--env-file` before `alpine`.

Where to look: The PORTS column, and any error after your `docker run`.

Next step: Only one container can hold a host port, so deal with the old one before you publish again.

### Quick reference

Close

### Cheat sheet

| Command or option | What it does |
| --- | --- |
| `-p 127.0.0.1:HOST:CONTAINER` | Publishes a container port on this machine only |
| `-p HOST:CONTAINER` | Publishes it on every host address |
| `-v NAME:/path` | Mounts a named volume Docker manages |
| `-v ./folder:/path` | Bind-mounts a folder from your machine |
| `-e NAME=value` | Sets one environment variable |
| `--env-file .env` | Sets the variables listed in a file kept out of Git |
| `docker rm -f NAME` | Stops and removes a container, freeing its host port |
| `docker volume ls` | Lists volumes |

Options go before the image name. Whether another machine can really connect also depends on its network and the host firewall.

## Static interaction alternatives

### predict

Question: at a café you run docker run -d -p 8080:80 nginx:alpine on your laptop; someone on the same Wi-Fi opens port 8080 at your laptop address, with no firewall in the way. What happens? Answer: they see the nginx page, because a port published without an address listens on every host address. Other options: nothing, because container ports never leave the laptop; they reach port 80 on their own laptop; connection refused because Docker publishes only to localhost.

### terminal

Terminal activity on a simulated laptop with Docker and the nginx:alpine image, and no containers running. The terminal runs docker run (-d, --name, -p), docker ps, curl http://localhost:8080 and docker rm -f. Task: run nginx on port 8080 so only your own laptop can reach it, then check it. Checklist: docker ps shows 127.0.0.1:8080 for web; the nginx page opens on port 8080.

### explore

Activity: choose storage for three kinds of data, one row each, from a named volume, a bind mount or no mount. The kinds are photos customers upload to the shop, SQL seed scripts you are still editing, and temporary files a build step writes and nobody reads again. The table in the reading compares the three storage choices.

### terminal

Terminal activity in a folder that holds a .env file with LOG_LEVEL and DB_PASSWORD lines. The terminal runs docker run --rm with -e or --env-file and the alpine image running env or printenv, plus cat .env. Task: give a container its settings at run time, first one value, then a whole file. Checklist: the container sees a value you passed with -e; the container sees both values from .env.

### terminal

Terminal activity on a simulated laptop: a container named preview from nginx:alpine is running and published on port 8080 on every host address. The terminal runs docker run (-d, --name, -p), docker ps, docker stop, docker rm, docker rm -f and curl http://localhost:8080. Task: make preview reachable from your laptop only, still on port 8080, and check that the page opens. Checklist: the exposed container is removed; a listing shows port 8080 published on 127.0.0.1 only; the page opens on port 8080.
