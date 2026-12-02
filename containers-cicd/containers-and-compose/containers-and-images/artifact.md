# Containers and images (Docker and Podman)

## Objectives

- Tell an image (a read-only, layered template) from a container (a running or stopped instance created from an image) in a described scenario
- Predict what a given docker run or podman run command does: which image it starts, the container name, and the effect of -d and --rm
- Explain that Podman runs the same OCI images, is daemonless on Linux but on macOS and Windows runs containers inside a Linux virtual machine started with podman machine, and accepts the same core build, run, ps and images commands used in this course

## Teaching

An image is a read-only template: the app's files, settings and a start command, stored as stacked layers. A container is one instance of an image, with its own thin writable layer on top. Running or stopped, it exists until you remove it.

`docker` is a shell command with options, like those in Linux foundations. These are the pieces you need now:

| Option | What it does |
| --- | --- |
| `docker run IMAGE` | Creates a new container every time |
| `-d` | Runs it in the background (detached) and prints its ID |
| `--name NAME` | Names it; names are unique, otherwise Docker invents one |
| `docker ps` | Lists running containers |

Worked example (shortened):

```
$ docker run -d --name demo nginx:alpine3f9c2a… (container ID)$ docker psIMAGE         STATUS         NAMESnginx:alpine  Up 5 seconds   demo
```

When a container's main process exits, the container stays behind with status `Exited`.

| Command | Effect | The image |
| --- | --- | --- |
| `docker ps -a` | Lists stopped containers too; plain `docker ps` shows only running ones | Unchanged |
| `docker rm NAME` | Removes a stopped container | Kept |
| `--rm` (on `run`) | Removes the container as soon as it exits | Kept |

Worked example: `hello-world` prints a greeting and exits.

```
$ docker run hello-worldHello from Docker! (shortened)$ docker ps -aIMAGE        STATUS                     NAMEShello-world  Exited (0) 9 seconds ago   eager_hopper
```

Docker and Podman follow the open OCI (Open Container Initiative) standards, so they run the same images. On Linux, Podman is daemonless: it needs no background service. Containers rely on Linux, so on macOS and Windows Podman runs them inside a Linux virtual machine, a small simulated Linux computer.

| Command | What it does |
| --- | --- |
| `podman machine init` | Creates the Linux VM, once |
| `podman machine start` | Starts the VM |
| `podman run`, `ps`, `images`, `build` | Same as the Docker commands |

A full image name starts with its registry, the online store it comes from, as in `docker.io/library/nginx:alpine`, so Podman never asks which registry to search.

Worked example, machine already running:

```
mac$ podman run -d --name sessions docker.io/library/redis:7mac$ podman ps
```

The team's demo laptop runs `storefront`, an nginx container, and last night's smoke test left a container behind. The demo has to stay up while you tidy.

## Model

Your machine (simulated): images and the containers made from them

### Images: read-only templates

- `nginx:alpine`
- `hello-world:latest`

### Containers: instances

- None yet.

Both images are already downloaded, so nothing is pulled in this practice.

## Recap

- An image is a read-only template; a container is a running or stopped instance of it. One image can make many containers.
- `--name` names a container, `-d` runs it in the background, and `--rm` deletes the container, never the image, when it exits.
- Podman runs the same OCI images and core commands: daemonless on Linux, a `podman machine` VM on macOS and Windows.

## Cheat sheet

Where to look: The worked example's `docker run` line in the reading column, and any Conflict error in the terminal.

Next step: Use that shape twice, changing only the name, then ask Docker for the list of running containers.

Where to look: The STATUS column of `docker ps -a` after each run.

Next step: Plain `docker ps` hides containers that have exited, so add `-a` after each run and compare whether a new hello-world row appears.

A traveller’s hair dryer only works on the electricity supply back home. In a country with a different supply, they plug a small converter box into the wall and plug the dryer into the converter. The dryer is unchanged; it simply runs on the supply the converter provides.

Containers need a Linux kernel, so macOS and Windows provide one inside a small Linux virtual machine, and the same images run there unchanged.

Where to look: The error message after your first `podman run` or `podman ps`.

Next step: On a Mac the Linux virtual machine must exist and be running before `run` works, so deal with the machine first, one subcommand at a time.

Where to look: The STATUS and NAMES columns of a listing that includes stopped containers.

Next step: Remove only the row that says Exited, by its name or ID.

### Quick reference

Close

### Cheat sheet

| Command or option | What it does |
| --- | --- |
| `docker run -d --name NAME IMAGE` | Starts a new background container with that name |
| `docker run --rm IMAGE` | Removes the container when it exits |
| `docker ps`, `docker ps -a` | Lists running containers, or all of them |
| `docker stop NAME`, `docker rm NAME` | Stops a container, or removes a stopped one |
| `podman machine init`, `podman machine start` | Creates and starts the Linux VM (macOS, Windows) |
| `podman run`, `ps`, `images`, `build` | Same core commands as Docker |

Names are unique per machine. Removing a container never removes its image.

## Static interaction alternatives

### predict

Question: you run docker run -d nginx:alpine three times; what do you have afterwards? Options: three images and three containers; one image and one container; one image and three containers; one container started three times. Answer: one image and three containers, because each run creates a new container from the same read-only image.

### terminal

Terminal activity on a simulated machine with Docker, the images nginx:alpine and hello-world already downloaded, and no containers yet. The terminal runs docker run (-d, --name), docker ps and docker stop. Task: run two named web servers from one image and confirm both are up. Checklist: two running containers from nginx:alpine, each with its own name; docker ps lists both.

### terminal

Terminal activity on a simulated machine with Docker and the hello-world image downloaded, and no containers yet. The terminal runs docker run (-d, --rm, --name), docker ps, docker ps -a, docker stop and docker rm. Task: find out what a short-lived container leaves behind, with and without --rm. Checklist: without --rm, see the container left as Exited; with --rm, see that no container is left.

### terminal

Terminal activity on a simulated Mac with Podman installed but no Linux VM yet. The terminal runs podman machine init and start, podman run (-d, --name) with a full image name, and podman ps. Task: run the team web server on a Mac with Podman, not Docker. Checklist: the Podman machine is running; web runs inside it in the background; podman ps lists web.

### terminal

Terminal activity on a shared demo laptop with Docker: a container named storefront from nginx:alpine is running, and an earlier smoke test left a stopped container behind. The terminal runs docker run, docker ps, docker ps -a, docker stop and docker rm. Task: remove what the smoke test left behind without stopping the demo server. Checklist: every container is listed, stopped ones too; the leftover container is removed; a last listing shows storefront still running and nothing stopped.
