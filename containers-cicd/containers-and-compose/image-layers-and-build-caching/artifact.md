# Reading: image layers and build caching

## Objectives

- Explain that RUN, COPY and ADD instructions each add an image layer and that a changed step invalidates the build cache for every later step
- Reorder a Dockerfile so dependency files are copied and installed before application source, and predict which steps rebuild after a source-only change
- Use a .dockerignore file to keep build output, version-control folders and local secret files out of the build context

## Teaching

| Instruction | What it does | Adds a layer? |
| --- | --- | --- |
| `RUN` | Runs a command and keeps the files it changes | Yes |
| `COPY` | Copies project files into the image | Yes |
| `ADD` | Copies files in, like `COPY` | Yes |
| `ENV`, `CMD` | Set image settings | No: no files change |

`docker build` reuses a stored layer, shown as `CACHED`, when the step and its copied files are unchanged. When one step changes, its cache is invalidated and every later step runs again.

Worked example: the output line `=> CACHED [2/5] WORKDIR /app` means step 2 of 5 reused its layer; `=> [3/5] COPY . .` ran again.

Source files change often; the dependency list rarely does. So copy only the dependency files, install, then copy the source: a source-only change then leaves the slow install `CACHED`.

Worked example: the back end, whose download step reads only `pom.xml` and the Maven wrapper.

```
FROM eclipse-temurin:25-jdkWORKDIR /appCOPY mvnw pom.xml ./COPY .mvn .mvnRUN ./mvnw -q dependency:go-offlineCOPY src ./src
```

Here, `npm ci` (HTML, CSS and JS course) reads only `package.json` and `package-lock.json`.

`docker build .` sends the folder, the build context, to the builder, and `COPY . .` copies all of it. A `.dockerignore` file there lists what to leave out, one name per line, like a `.gitignore` (Git foundations).

The front-end build context

- ├── package.json
- ├── package-lock.json
- ├── src/
- ├── public/
- ├── index.html
- ├── vite.config.js
- ├── node_modules/
- ├── dist/
- ├── .git/
- └── .env

Worked example for the back end: `target` (build output), `.idea` (editor settings), `.git` and `.env`, each on its own line.

A teammate split the copy to speed up CI. Now `RUN npm ci` fails in CI, and a change in `src` still reinstalls every package.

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

Where to look: Which line first copies `src/App.jsx` into the image?

Next step: A changed step reruns every step after it. Ask what `npm ci` actually reads, and bring only that in before it.

Where to look: The folder listing in the reading column.

Next step: For each entry ask: does `npm ci` or `npm run build` read it? If not, or if it holds secrets, it belongs in the file.

Where to look: The Problems tab, then the two copy lines above `RUN npm ci`.

Next step: Ask what `npm ci` reads, and which step is the first to copy `src`.

### Quick reference

Close

### Cheat sheet

| Syntax or command | What it does | Example |
| --- | --- | --- |
| `RUN` command | Runs a command during the build; changed files become a layer | `RUN java -version` |
| `COPY` src dest | Copies files in; its layer is reused while those files are unchanged | `COPY app.conf /etc/app/` |
| `ENV`, `CMD` | Set image settings; no files change | `ENV MODE=prod` |
| `=> CACHED [n/m]` step | Docker reused this step's stored layer | `=> CACHED [2/5] WORKDIR /app` |
| A changed step | Reruns itself and every later step | Step 3 changes: steps 3 to 5 run again |
| `.dockerignore` name | Leaves a file or folder out of the build context | `tmp` |
| `.dockerignore` folder`/` | Leaves a whole folder out | `coverage/` |
| `.dockerignore` `*` pattern | Leaves out every match | `*.log` |
| `#` comment | A comment line in `.dockerignore` | `# local output` |

Versions shown: Docker Engine 29 with BuildKit and the `node:24-alpine` image. Build output is simulated and shortened: timings and some lines are left out.

## Static interaction alternatives

### predict

Question: a front-end Dockerfile has FROM node:24-alpine, WORKDIR /app, COPY . ., RUN npm ci and RUN npm run build. You edit src/App.jsx and build again. Which steps run again? Answer: COPY . . and every step after it, including npm ci, because the changed file invalidates COPY . . and every later step is rebuilt. Not only the build step; not every step (FROM and WORKDIR stay cached); not none (a copied file changed).

### explore

Activity: build the front-end Dockerfile three times. First build everything runs. Rebuild with nothing changed, then change src/App.jsx and rebuild, and compare which steps say CACHED each time. Checklist: a rebuild with nothing changed; a rebuild after changing src/App.jsx.

### terminal

Editor activity: fix the front-end Dockerfile so a change to one source file no longer reinstalls the packages. Given: FROM node:24-alpine, WORKDIR /app, COPY . ., RUN npm ci, RUN npm run build, with one TODO comment above COPY . . . Checklist: after a source-only change, npm ci stays CACHED.

### terminal

Editor activity: write .dockerignore for the front-end folder. The folder holds package.json, package-lock.json, src/, public/, index.html, vite.config.js, node_modules/, dist/, .git/ and .env. Given: an empty file with a TODO comment. Checklist: the context keeps what the build needs and nothing else.

### terminal

Editor activity: fix a teammate's front-end Dockerfile. Given: FROM node:24-alpine, WORKDIR /app, COPY package.json ./, COPY src ./src, RUN npm ci, COPY . ., RUN npm run build, with a TODO comment above each of the two copy lines. Checklist: npm ci gets every file it reads; a source-only change keeps npm ci CACHED.
