# Containers and images (Docker and Podman)

## Objectives

- Tell an image (a read-only, layered template) from a container (a running or stopped instance created from an image) in a described scenario
- Predict what a given docker run or podman run command does: which image it starts, the container name, and the effect of -d and --rm
- Explain that Podman runs the same OCI images, is daemonless on Linux but on macOS and Windows runs containers inside a Linux virtual machine started with podman machine, and accepts the same core build, run, ps and images commands used in this course

## Teaching

### Guess what repeated run commands create

This has not been taught yet, so guess; Activity 2 explains.

Docker packages an app with everything it needs and runs it apart from the rest of the computer. `docker run nginx:alpine` starts the nginx web server package; `-d` runs it in the background.

### Activity checks

In progress

You commit to one guess and say how sure you are.

### Start named containers from one image

An image is a read-only template, stored as stacked layers of files: the app's files, settings and a start command.

A container is one instance of an image, with its own thin writable layer on top. Running or stopped, it exists until you remove it.

`docker` is a shell command with options, like those in Linux foundations. `docker run IMAGE` creates a new container every time. `-d` (detached) runs it in the background and prints its ID. `--name demo` names it; otherwise Docker invents a name. Names are unique. `docker ps` lists running containers.

Worked example (shortened):

```
$ docker run -d --name demo nginx:alpine
3f9c2a…  (container ID)
$ docker ps
IMAGE          STATUS         NAMES
nginx:alpine   Up 5 seconds   demo
```

### Activity checks

In progress

- Two running containers from `nginx:alpine`, each with its own name
- `docker ps` lists both

### Keep or clean up containers that exit

When a container's main process exits, the container stays behind with status `Exited`. `docker ps` shows only running containers; `docker ps -a` (all) adds stopped ones. `docker rm NAME` removes a stopped container.

`--rm` removes the container automatically when it exits. Removing a container never removes its image.

Worked example: `hello-world` prints a greeting and exits.

```
$ docker run hello-world
Hello from Docker! (shortened)
$ docker ps -a
IMAGE         STATUS                     NAMES
hello-world   Exited (0) 9 seconds ago   eager_hopper
```

### On the job

Decision: Should this container be removed when it exits, or kept?

Use it when: It is a one-off job, such as a quick test, and you need nothing from it afterwards; add `--rm`.

→ Choose something else when: You may need to inspect it after a crash; leave out `--rm` and remove it later with `docker rm`.

At work: You clean up dozens of Exited containers left by test runs, and decide which commands in the team's scripts get `--rm`.

In interviews: “How does an image differ from a container?”, then what `--rm` deletes; Activity 5 asks the second.

### Activity checks

In progress

- Without `--rm`: see the container left as Exited
- With `--rm`: see that no container is left

### Run the same image with Podman on a Mac

Docker and Podman follow the open OCI (Open Container Initiative) standards, so they run the same images and share the core commands: `build`, `run`, `ps`, `images`. On Linux, Podman is daemonless: it needs no background service.

Containers rely on Linux, so on macOS and Windows Podman runs them inside a Linux virtual machine, a small simulated Linux computer. `podman machine init` creates it once; `podman machine start` starts it.

A full image name starts with its registry, the online store it comes from, as in `docker.io/library/nginx:alpine`, so Podman never asks which registry to search.

Worked example, machine already running:

```
mac$ podman run -d --name cache docker.io/library/redis:7
mac$ podman ps
```

### Activity checks

In progress

- The Podman machine is running
- `web` runs inside it in the background
- `podman ps` lists `web`

### Say what a crashed container leaves behind

Interviewers often ask this exact question. Read the command one flag at a time before you choose.

### Activity checks

In progress

You choose what is left and say how sure you are.

## Model

Your machine (simulated): images and the containers made from them

### Images: read-only templates

- `nginx:alpine`
- `hello-world:latest`

### Containers: instances

- None yet.

Both images are already downloaded, so nothing is pulled in this practice.

## Recap

- Image: read-only template. Container: a running or stopped instance. One image, many containers.
- `--name` names it, `-d` runs it in the background, `--rm` deletes the container, never the image, on exit.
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

|  |  |
| --- | --- |
| `docker run -d --name web nginx:alpine` | new background container named web |
| `docker run --rm IMAGE` | remove the container when it exits |
| `docker ps` / `docker ps -a` | running / all containers |
| `docker stop web` / `docker rm web` | stop / remove a container |
| `podman machine init`, `podman machine start` | create and start the Linux VM (macOS, Windows) |
| `podman run`, `ps`, `images`, `build` | same core commands as Docker |

## Sources

Re-checked against these live official sources on 1 December 2026. Versions shown: Docker Engine 29 and Podman 6 (the course compatibility baseline). Terminal output is simulated and shortened where marked; IDs, times and some message wording differ on a real machine.

- Docker Docs: What is a container?
- Docker Docs: What is an image?
- Docker CLI reference: docker container run (-d, --rm, --name)
- Docker CLI reference: docker container ls (docker ps, -a)
- Podman documentation: What is Podman?
- Podman documentation: podman machine
- Podman documentation: podman machine start
- Podman documentation: podman run
- OCI Image Format Specification

## Static interaction alternatives

### predict

Prediction (practice, not scored): you run docker run -d nginx:alpine three times. Answer: one image and three containers. Each docker run creates a new container from the same read-only image; the image is not copied. It is not three images, not one container restarted, and not one container.

### terminal

Terminal activity: start two named background containers from nginx:alpine, then list them. Worked example: docker run -d --name web1 nginx:alpine prints a long container ID; docker run -d --name web2 nginx:alpine prints another; docker ps lists web1 and web2, both with IMAGE nginx:alpine and STATUS Up. Reusing a name fails with a Conflict error because names must be unique.

### terminal

Terminal activity: hello-world prints a message and exits. docker run hello-world prints Hello from Docker!; docker ps -a then lists that container with STATUS Exited (0). docker run --rm hello-world prints the same message, but docker ps -a shows no new container, because --rm removed it when it exited. The hello-world image stays in both cases.

### terminal

Terminal activity on a simulated Mac: podman run fails until the Linux VM exists and is running. podman machine init creates it; podman machine start starts it; podman run -d --name web docker.io/library/nginx:alpine prints a container ID; podman ps lists web with STATUS Up.

### mcq

Apply question: docker run -d --rm --name api shop-api:1.0, then the main process exits. Answer: the image shop-api:1.0 stays and the container api is removed, because --rm removes the container when it exits and never removes the image. Not both removed (images are kept); not Exited in docker ps -a (that would need no --rm); not image removed (removing a container never removes its image). Retry as listings: docker ps -a has no api row and the image list still has shop-api:1.0.
