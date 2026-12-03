# Multi-stage builds: back-end and front-end images

## Objectives

- Write a back-end Dockerfile that builds the jar in a JDK stage and ships only the jar on a JRE
- Write a front-end Dockerfile that builds with Node and serves only the build output with nginx
- Explain how COPY --from keeps compilers, caches and source out of the final image, and why that makes it smaller

## Teaching

Every `FROM` starts a new stage. The last stage becomes the image; earlier stages are left behind.

| Instruction | What it does |
| --- | --- |
| `FROM` … `AS build` | Starts a stage and names it `build` |
| `COPY --from=build` | Takes files out of that stage |
| `RUN` | Runs during the build, never at container start |
| `ENTRYPOINT` | Names the program a new container launches |

Worked example: a last stage copying from a stage named `builder`.

```
FROM eclipse-temurin:25-jreCOPY --from=builder /src/out/report.jar /report.jarENTRYPOINT ["java", "-jar", "/report.jar"]
```

The front end needs Node only to build: Vite (from the React course) writes plain HTML, CSS and JavaScript into `dist`.

The final stage starts `FROM nginx:alpine`, a web server that serves files from `/usr/share/nginx/html`.

Worked example: a `docs` stage's site, served by nginx.

```
COPY --from=docs /site/public /usr/share/nginx/html
```

Only the last stage ships; its `FROM` and `COPY` lines decide its contents.

Multi-stage back-end build: what ships What ships from a multi-stage back-end build; the caption below describes it. Project folder mvnw, pom.xml, src/ JDK, Maven cache, source left behind target/*.jar packaged, then copied out app.jar ships; ENTRYPOINT java -jar Java runtime (JRE) ships: the final base image COPY package COPY --from=build Build stage Final stage

In words: the project folder goes into the JDK build stage, which packages `target/*.jar`. Only that jar crosses, with `COPY --from=build`, into the JRE final stage as `app.jar`. Nothing else leaves the build stage.

So the image downloads faster and gives an attacker fewer tools.

A code review flagged a teammate's back-end image: it still holds the source and the Maven cache, though its last stage already starts from a JRE.

## Recap

- Each `FROM` starts a stage, `AS` names it, and the last stage is the image.
- Back end: a JDK stage packages the jar; a JRE stage copies in only the jar and starts it.
- Front end: Node builds `dist`; nginx copies in only `dist`. Tools and source stay out.

Podman builds the same file with `podman build`.

## Cheat sheet

Where to look: The build stage's `WORKDIR` and its `package` line (the Maven `package` step from the Spring Boot course), then the first Problem.

Next step: The jar lands in `target/` under that working directory. Copy it from there by stage name, and make the start command name the file you copied it to.

Where to look: The `WORKDIR` of the Node stage and its `npm run build` line.

Next step: The build writes `dist` inside that folder. Copy just that folder, from the named stage, to where nginx looks for files.

Where to look: The diagram in the reading column.

Next step: For each item, ask which stage created it and whether a `COPY --from` line moves it into the final stage.

Where to look: The `COPY --from` line in the last stage: what does it copy?

Next step: The jar is in `target/` under the build stage's `WORKDIR`. Copy just that file, then make `ENTRYPOINT` name where you put it.

### Quick reference

Close

### Cheat sheet

| Syntax or command | What it does | Example |
| --- | --- | --- |
| `FROM` image `AS` name | Starts a stage and names it | `FROM node:24-alpine AS web` |
| `FROM` image | The last `FROM` starts the stage that becomes the image | `FROM eclipse-temurin:25-jre` |
| `WORKDIR` path | Sets the folder that later lines work in | `WORKDIR /srv` |
| `COPY` src dest | Copies local files in | `COPY package.json ./` |
| `COPY --from=`name src dest | Takes files from a named stage | `COPY --from=web /site/out ./out` |
| `RUN` command | Runs a command during the build | `RUN npm ci` |
| `ENTRYPOINT ["`cmd`", "`arg`"]` | Names the program a new container launches | `ENTRYPOINT ["java", "-jar", "tool.jar"]` |
| `/usr/share/nginx/html` | The folder the nginx image serves files from | `COPY index.html /usr/share/nginx/html/` |
| `docker build -t` name `.` | Builds an image from the Dockerfile in this folder | `docker build -t shop-api .` |
| `podman build -t` name `.` | The same build with Podman | `podman build -t shop-api .` |

Versions shown: Docker Engine 29, eclipse-temurin 25, `node:24-alpine`, `nginx:alpine`, Spring Boot 4.1 with the Maven wrapper, Vite. The editor output compares image contents, not measured sizes.

## Static interaction alternatives

### predict

Question: a one-stage back-end image starts FROM eclipse-temurin:25-jdk, copies the project and runs the Maven wrapper to package the jar. What ends up in that image? Answer: the JDK, the Maven download cache, the source and the jar, because everything a single stage creates ships. Not only the jar; not just a runtime and the jar (that needs a second stage); not only the source.

### terminal

Editor activity: complete the back-end Dockerfile. Stage 1 (given): FROM eclipse-temurin:25-jdk AS build, WORKDIR /app, copy mvnw, pom.xml and .mvn, RUN ./mvnw -q dependency:go-offline, COPY src ./src, RUN ./mvnw -q package -DskipTests. Under three TODO comments, write a second stage on a JRE image that copies in only the jar from the build stage and starts it.

### terminal

Editor activity: complete the front-end Dockerfile. Stage 1 (given): FROM node:24-alpine AS ui, WORKDIR /app, COPY package.json package-lock.json ./, RUN npm ci, COPY . ., RUN npm run build. Under two TODO comments, write a second stage on an nginx image that copies in only the built site from the Node stage, to where nginx serves files.

### explore

Activity: mark which of five items end up in the final back-end image: the JDK compiler and tools, the Maven download cache, the Java source in src/, the application jar and the Java runtime (JRE). The diagram and its caption show the two stages.

### terminal

Editor activity: fix a teammate's back-end Dockerfile whose image still holds the source and the Maven cache. Stage 1 is the same JDK stage named build. The last stage is FROM eclipse-temurin:25-jre, COPY --from=build /app /app, ENTRYPOINT ["java", "-jar", "/app/target/app.jar"], with a TODO comment above each of the last two lines.
