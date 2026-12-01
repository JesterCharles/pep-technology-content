# Multi-stage builds: back-end and front-end images

## Objectives

- Write a two-stage Dockerfile for the Spring Boot back end that builds the jar in a JDK stage and copies only the jar into a JRE runtime stage
- Write a two-stage Dockerfile for the front end that builds static files with Node and serves only the build output with nginx
- Explain how COPY --from keeps compilers, package caches and source files out of the final image, and why that makes the image smaller

## Teaching

### Guess what one stage ships

This has not been taught yet, so guess; Activity 2 explains.

### Activity checks

In progress

You commit to one guess and say how sure you are.

### Ship only a JRE and the jar

Every `FROM` starts a new stage; `FROM eclipse-temurin:25-jdk AS build` names this JDK stage `build`.

The last stage becomes the image. Start it from a JRE image and copy in only the jar with `COPY --from=build`, which reads from that stage, not your folder.

`ENTRYPOINT` sets the command the container runs; `RUN` runs only while building.

Worked example, stage `builder`:

```
FROM eclipse-temurin:25-jre
COPY --from=builder /src/out/report.jar /report.jar
ENTRYPOINT ["java", "-jar", "/report.jar"]
```

### On the job

Decision: One stage or two for this image?

Use it when: The build needs tools the app never runs with, like a JDK.

→ Choose something else when: CI already built the jar; one JRE stage copying it in is enough.

At work: A reviewer or security scan flags an image still carrying the JDK and source.

In interviews: “What is a multi-stage build, and why use one?” Activity 4 practises it.

### Activity checks

In progress

- The last stage holds a JRE and the jar and starts it

### Serve built files with nginx

The front end needs Node only to build. `npm run build` (Vite, React course) writes plain HTML, CSS and JavaScript into `dist`.

The final stage starts `FROM nginx:alpine`, a web server that serves files from `/usr/share/nginx/html`. Copy only `dist` there.

A `docs` stage ends with `COPY --from=docs /site/public /usr/share/nginx/html`.

### Activity checks

In progress

- An nginx stage serves only the built files

### Check what reaches the image

Only the last stage ships: its base image plus what you copy in.

Multi-stage back-end build: what ships One column, top to bottom: the project folder is copied into the build stage, which packages a jar; only that jar is copied with COPY --from=build into the final stage, the image. The caption below describes every part. Project folder mvnw, pom.xml, src/ JDK, Maven cache, source left behind target/*.jar packaged, then copied out app.jar ships; ENTRYPOINT java -jar Java runtime (JRE) ships: the final base image COPY package COPY --from=build Build stage Final stage

In words: the project folder goes into the JDK build stage, which packages `target/*.jar`. Only that jar crosses, with `COPY --from=build`, into the JRE final stage as `app.jar`. The JDK, Maven cache and source stay behind.

So compilers, caches and source never ship: a smaller download and fewer tools for an attacker.

### Activity checks

In progress

- You mark exactly what reaches the final image

### Find why an image is too big

This is a common code-review finding.

### Activity checks

In progress

You choose the cause and say how sure you are.

## Model

Your back-end image (simulated)

### Build stage (JDK)

- JDK compiler and tools
- Maven download cache
- Java source in `src`
- The jar in `target`

### The image

- That is the question in your task.

Left behind: whatever is not copied.

## Recap

- Each `FROM` starts a stage; `AS build` names it; the last stage is the image.
- Back end: JDK stage packages the jar; JRE stage copies only the jar.
- Front end: Node builds `dist`; nginx copies only `dist`. Tools and source stay out.

## Cheat sheet

Where to look: The build stage's `WORKDIR` and its `package` line (the Maven `package` step from the Spring Boot course), then the first Problem.

Next step: The jar lands in `target/` under that working directory. Copy it from there by stage name, and make the start command name the file you copied it to.

Where to look: The `WORKDIR` of the Node stage and its `npm run build` line.

Next step: The build writes `dist` inside that folder. Copy just that folder, from the named stage, to where nginx looks for files.

Where to look: The diagram in the reading column.

Next step: For each item, ask which stage created it and whether a `COPY --from` line moves it into the final stage.

```
# backend/Dockerfile
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN ./mvnw -q dependency:go-offline
COPY src ./src
RUN ./mvnw -q package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

```
# frontend/Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

Podman builds the same file with `podman build`.

## Sources

Re-checked against these live official sources on 1 December 2026. Versions shown: Docker Engine 29, eclipse-temurin 25, node:24-alpine, nginx:alpine, Spring Boot 4.1 with the Maven wrapper, Vite. The diagram and panels compare image contents, not measured sizes.

- Docker Docs: Multi-stage builds (AS names, COPY --from)
- Docker Docs: Building best practices (use multi-stage builds)
- Dockerfile reference: FROM ... AS, COPY --from, ENTRYPOINT
- Spring Boot reference: Dockerfiles
- Vite guide: Building for production (output in dist)
- Docker Hub: nginx official image (static content in /usr/share/nginx/html)
- Docker Hub: eclipse-temurin official image (25-jdk, 25-jre tags)
- Podman documentation: podman build

## Static interaction alternatives

### predict

Prediction (practice, not scored): a one-stage image FROM eclipse-temurin:25-jdk copies the project and packages the jar. Answer: the JDK, the Maven download cache, the source and the jar all end up in the image, because everything a single stage creates ships. Not only the jar; not just a runtime and the jar (that needs a second stage); not only source.

### terminal

Editor activity: complete the back-end Dockerfile. Stage 1 (given): FROM eclipse-temurin:25-jdk AS build, WORKDIR /app, copy mvnw, pom.xml and .mvn, RUN ./mvnw -q dependency:go-offline, COPY src ./src, RUN ./mvnw -q package -DskipTests. Stage 2 (written by the learner): FROM eclipse-temurin:25-jre, WORKDIR /app, COPY --from=build /app/target/*.jar app.jar, ENTRYPOINT ["java", "-jar", "app.jar"]. Copying /app or the whole folder would ship the source and caches; RUN java -jar would run during the build instead of when the container starts.

### terminal

Editor activity: complete the front-end Dockerfile. Stage 1 (given): FROM node:24-alpine AS build, WORKDIR /app, COPY package.json package-lock.json ./, RUN npm ci, COPY . ., RUN npm run build. Stage 2 (written by the learner): FROM nginx:alpine, COPY --from=build /app/dist /usr/share/nginx/html. Copying /app would ship node_modules and source; COPY dist without --from reads your own folder, not the build stage.

### explore

Activity: which items are in the final back-end image? Inside: the Java runtime (JRE), from the final stage base, and the application jar, copied with COPY --from. Left behind in the build stage: the JDK compiler and tools, the Maven download cache and the Java source.

### mcq

Apply question: the last stage is FROM eclipse-temurin:25-jre, COPY --from=build /app /app, ENTRYPOINT java -jar /app/target/app.jar, and the image still has the source and Maven cache. Answer: COPY --from=build /app /app copies the whole build folder, so the source and cache ship. The JDK in stage 1 is left behind; the JRE base is right; ENTRYPOINT only starts the jar. Retry as a fix: copy only the jar with COPY --from=build /app/target/*.jar app.jar (and start app.jar).
