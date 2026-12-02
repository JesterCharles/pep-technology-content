# Reading: image layers and build caching

## Objectives

- Explain that RUN, COPY and ADD instructions each add an image layer and that a changed step invalidates the build cache for every later step
- Reorder a Dockerfile so dependency files are copied and installed before application source, and predict which steps rebuild after a source-only change
- Use a .dockerignore file to keep build output, version-control folders and local secret files out of the build context

## Teaching

### Guess what a one-file change rebuilds

This has not been taught yet, so guess; Activity 2 explains.

A Dockerfile lists the steps that build an image; `docker build` runs them top to bottom. `FROM` picks a starting image, `WORKDIR` a folder; `COPY` copies project files in; `RUN` runs a command, such as `npm ci` to install packages.

### Activity checks

In progress

You commit to one guess and say how sure you are.

### Read which build steps Docker reused

`RUN`, `COPY` and `ADD` change files, so each adds a layer to the image. Settings such as `ENV` or `CMD` add no files.

`docker build` reuses a stored layer, shown as `CACHED`, when the step and its copied files are unchanged.

When one step changes, its cache is invalidated and every later step runs again.

Worked example: the output line `=> CACHED [2/5] WORKDIR /app` means step 2 of 5 reused its layer; `=> [3/5] COPY . .` ran again.

### Activity checks

In progress

- A rebuild with nothing changed
- A rebuild after changing `src/App.jsx`

### Reorder a Dockerfile so installs stay cached

Source files change often; the dependency list rarely does. So copy only the dependency files, install, then copy the source. A source-only change then reruns only the source copy and later steps; the slow install stays `CACHED`.

Worked example: a Python service, whose install reads only `requirements.txt`.

```
FROM python:3.13-slim
WORKDIR /srv
COPY requirements.txt ./
RUN pip install -r requirements.txt
COPY . .
```

Here, `npm ci` (HTML, CSS and JS course) reads only `package.json` and `package-lock.json`.

### On the job

Decision: Copy the whole project at once, or the dependency files first?

Use it when: Packages install from a lock file such as `package-lock.json`.

→ Choose something else when: Nothing is installed, as when nginx only serves ready-made files; one `COPY . .` is simpler.

At work: When CI builds get slow, reviewers check the Dockerfile's copy order first.

In interviews: “Why does my build reinstall everything after a one-line change?”; Activity 5 asks a variant.

### Activity checks

In progress

- After a source-only change, `npm ci` stays `CACHED`

### Keep secrets and old output out of the build

`docker build .` sends the folder, the build context, to the builder; `COPY . .` copies all of it. A `.dockerignore` file there lists what to leave out, one name per line, like a `.gitignore` (Git foundations). Ignored files never reach the image.

Worked example for the Python service: `.venv` (installed packages), `__pycache__`, `.git` and `.env` (secrets), each on its own line.

### Activity checks

In progress

- `.dockerignore` leaves out what the build does not need and keeps what it does

### Predict what a dependency bump rebuilds

Interviewers often ask how to speed up a slow build. Steps count from 1 at `FROM`, as in the build output.

### Activity checks

In progress

You choose the steps that run again and say how sure you are.

## Model

Front-end Dockerfile and last build (simulated)

```
FROM node:24-alpine
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build
```

Nothing built yet.

## Recap

- `RUN`, `COPY` and `ADD` add layers. A changed step invalidates every later step.
- Dependency files, install, then source: a source change keeps the install cached.
- `.dockerignore` keeps output, `.git` and secrets out of the context.

## Cheat sheet

Where to look: The build output lines that start with `CACHED`.

Next step: Find the first step that ran after your change, then check whether any step below it stayed cached.

Where to look: The first item in the Problems tab, then the Output tab.

Next step: Find the first line that copies `src/App.jsx`: it and every line below it run again. Is `npm ci` above or below that line?

Where to look: The folder listing in the panel above the editor.

Next step: For each entry ask: does `npm ci` or `npm run build` read it? If not, or if it holds secrets, it belongs in the file.

```
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
```

```
# .dockerignore
node_modules
dist
.git
.env
```

## Sources

Re-checked against these live official sources on 1 December 2026. Versions shown: Docker Engine 29 with BuildKit and the node:24-alpine image. Build output is simulated and shortened: timings and some lines are left out.

- Docker Docs: Understanding the image layers
- Docker Docs: Docker build cache
- Docker Docs: Build cache invalidation
- Docker Docs: Optimize cache usage in builds (order your layers, keep the context small)
- Docker Docs: Build context and .dockerignore files
- Dockerfile reference: RUN, COPY, ADD

## Static interaction alternatives

### predict

Prediction (practice, not scored): with FROM node:24-alpine, WORKDIR /app, COPY . ., RUN npm ci, RUN npm run build, you change src/App.jsx and build again. Answer: COPY . . and every step after it, including npm ci, run again. The changed file invalidates COPY . ., and every later step is rebuilt. Not only the build step; not every step (FROM and WORKDIR stay cached); not none (a copied file changed).

### explore

Activity: build the Dockerfile twice. With nothing changed, every step after FROM shows CACHED. After changing src/App.jsx, COPY . . changes, so it and both later steps (npm ci and npm run build) run again: [3/5] COPY . ., [4/5] RUN npm ci, [5/5] RUN npm run build.

### terminal

Editor activity: reorder the Dockerfile. A cache-friendly order after FROM node:24-alpine and WORKDIR /app is: COPY package.json package-lock.json ./, RUN npm ci, COPY . ., RUN npm run build. With that order, a build after a source-only change shows CACHED for the package copy and npm ci, and runs only COPY . . and npm run build.

### terminal

Editor activity: write .dockerignore. Leave out node_modules (installed packages, rebuilt by npm ci), dist (build output), .git (version control) and .env (local secrets). Keep package.json, package-lock.json, src, public, index.html and vite.config.js, which the build needs.

### mcq

Apply question: reordered Dockerfile (FROM, WORKDIR, COPY package.json package-lock.json ./, RUN npm ci, COPY . ., RUN npm run build); you change package.json. Answer: steps 3 to 6 run again, because the first changed step is the package copy and every later step is invalidated. Not only npm ci (later steps rebuild too); not only steps 5 and 6 (package.json is copied in step 3); not none (a copied file changed). Retry as build output: run 3/6, run 4/6, run 5/6, run 6/6.
