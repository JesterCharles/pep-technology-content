# Review scenarios: images, Compose and the local stack

## Objectives

- Choose the back-end Dockerfile that keeps the dependency download cached after a source-only change and ships only a Java runtime and the jar
- Choose the datasource URL and start-up condition that let the API reach PostgreSQL by service name and container port once the database is healthy
- Predict who can reach a port published on 127.0.0.1 and what data survives docker compose down and docker compose down -v

## Teaching

The pull request adds the API's first Dockerfile. It works, but CI is slow: every edit to one Java file downloads all the Maven dependencies again, and the image ships the JDK and the source along with the jar. Here is the file.

```
FROM eclipse-temurin:25-jdkWORKDIR /appCOPY . .RUN ./mvnw -q package -DskipTestsENTRYPOINT ["java", "-jar", "target/shop.jar"]
```

Revisit: Image layers and build caching; Multi-stage builds.

With the image fixed, the teammate runs `docker compose up -d` and the API container exits straight away. `docker compose ps -a` lists it as `Exited (1)`, and `docker compose logs api` ends with `Connection to localhost:15432 refused`. Odd: from the laptop, `psql` connects to `localhost` port 15432 without trouble. Here is the `compose.yaml`. Interviewers often hand you a file like this and ask why the API cannot connect.

```
services:  api:    build: ./backend    ports:      - "127.0.0.1:8080:8080"    environment:      SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:15432/shop      SPRING_DATASOURCE_USERNAME: shop      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}    depends_on:      - db  db:    image: postgres:18    ports:      - "127.0.0.1:15432:5432"    environment:      POSTGRES_DB: shop      POSTGRES_USER: shop      POSTGRES_PASSWORD: ${DB_PASSWORD}    volumes:      - pgdata:/var/lib/postgresqlvolumes:  pgdata:
```

Revisit: Service-name networking; depends_on with health checks; Debugging with logs and exec.

The stack now runs with the fixed file on a current Docker Engine (release 28 or later). `api` publishes `127.0.0.1:8080:8080`, `db` publishes `127.0.0.1:15432:5432`, and `db` keeps its data in the named volume `pgdata`. The teammate adds three orders through the API, then tries three things. Interviewers often ask what happens to a database's data when its containers are removed.

| Step | What happens |
| --- | --- |
| 1 | A colleague on the same office network opens the teammate's laptop address on port `8080` in a browser. |
| 2 | The teammate runs `docker compose down`, then `docker compose up -d`, and lists the orders. |
| 3 | The teammate runs `docker compose down -v`, then `docker compose up -d`, and lists the orders. |

Revisit: Ports, volumes and environment variables; Compose: the Spring Boot service and its database.

## Recap

- `RUN`, `COPY` and `ADD` add layers, and a changed step rebuilds every later step: copy the dependency files, download, then copy `src`.
- Each `FROM` starts a stage and the last stage is the image. `COPY --from=build` copies only the jar into a JRE stage, leaving the JDK, the Maven cache and the source behind.
- Inside a container, `localhost` is that container. Services reach each other by service name and container port, such as `db:5432`; your laptop uses `localhost` and the published host port. A healthcheck with `condition: service_healthy` makes the API start after PostgreSQL is ready.
- A port published on `127.0.0.1` is reachable from this machine only. Named volumes survive `docker compose down`; `down -v` deletes them.

## Cheat sheet

Where to act: The build stage of each option, up to its `RUN` that downloads dependencies.

Next step: List the files each option has copied before that `RUN`, and ask whether editing one file under `src` changes any of them.

Another hint Hint 2 of 2 for Activity 2

Where to act: The final stage of each option: its `FROM` line and its `COPY --from` line.

Next step: List what that stage starts from and exactly which paths it copies out of the build stage, then compare the list with what the running app needs: a Java runtime and the jar.

Where to act: The host and port in `SPRING_DATASOURCE_URL`, read from inside the api container.

Next step: Ask what `localhost` means inside a container, then find the name and port another service uses to reach db on the Compose network.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `depends_on` entry under api.

Next step: Ask whether a plain `depends_on` waits until PostgreSQL accepts connections or only until its container is running, and what the db service needs before Compose can tell the difference.

Where to act: The address part, `127.0.0.1`, of api's ports entry.

Next step: Ask which host addresses a port published on 127.0.0.1 listens on, and whether a request from another machine arrives on it.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `pgdata` volume and the two `down` commands.

Next step: List what a plain `docker compose down` removes, then what `-v` adds to that list, and check where the orders are stored.

### Quick reference

Close

### Cheat sheet

| Topic | Remember |
| --- | --- |
| Cache order | A changed step rebuilds every later step; `CACHED` marks a step whose inputs did not change, so put the steps that change least first |
| Final image | The last `FROM` stage is the image; `COPY --from=stage path dest` brings in only what you name |
| Database URL | `jdbc:postgresql://service:port/database`: from another container, the host is a service name |
| Start order | `depends_on` alone waits only for the container to start; its `condition` can wait for a health check, which needs a `healthcheck` |
| Published port | `host-address:host-port:container-port`: the first part chooses which host address listens |
| Data | A named volume lives apart from the containers that mount it; `docker compose down --help` lists what each flag removes |

## Static interaction alternatives

### predict

Question: In the pull request, which file tells Docker how to build the API’s image? Options: compose.yaml; Dockerfile; pom.xml; .env

### mcq

Question: Which Dockerfile fixes both problems? Option A: FROM eclipse-temurin:25-jdk AS build WORKDIR /app COPY mvnw pom.xml ./ COPY .mvn .mvn RUN ./mvnw -q dependency:go-offline COPY src ./src RUN ./mvnw -q package -DskipTests FROM eclipse-temurin:25-jre WORKDIR /app COPY --from=build /app /app ENTRYPOINT ["java", "-jar", "target/shop.jar"] Option B: FROM eclipse-temurin:25-jdk AS build WORKDIR /app COPY mvnw pom.xml ./ COPY .mvn .mvn RUN ./mvnw -q dependency:go-offline COPY src ./src RUN ./mvnw -q package -DskipTests FROM eclipse-temurin:25-jre WORKDIR /app COPY --from=build /app/target/*.jar app.jar ENTRYPOINT ["java", "-jar", "app.jar"] Option C: FROM eclipse-temurin:25-jdk AS build WORKDIR /app COPY . . RUN ./mvnw -q dependency:go-offline RUN ./mvnw -q package -DskipTests FROM eclipse-temurin:25-jre WORKDIR /app COPY --from=build /app/target/*.jar app.jar ENTRYPOINT ["java", "-jar", "app.jar"] Option D: FROM eclipse-temurin:25-jdk AS build WORKDIR /app COPY mvnw pom.xml ./ COPY .mvn .mvn RUN ./mvnw -q dependency:go-offline COPY src ./src RUN ./mvnw -q package -DskipTests FROM eclipse-temurin:25-jdk WORKDIR /app COPY --from=build /app/target/*.jar app.jar ENTRYPOINT ["java", "-jar", "app.jar"] Answer: option B.

### mcq

Question: Which change lets the API connect on every start? Option A: Keep jdbc:postgresql://localhost:15432/shop, since psql reaches it from the laptop; add a pg_isready healthcheck to db and condition: service_healthy to api's depends_on. Option B: Use jdbc:postgresql://db:15432/shop; add a pg_isready healthcheck to db and condition: service_healthy to api's depends_on. Option C: Use jdbc:postgresql://db:5432/shop; add a pg_isready healthcheck to db and condition: service_healthy to api's depends_on. Option D: Use jdbc:postgresql://db:5432/shop and keep depends_on: - db as it is. Answer: option C.

### mcq

Question: What happens in each of the three steps? Option A: 1: the colleague cannot connect. 2: the three orders are still there. 3: the orders are gone. Option B: 1: the colleague reaches the API. 2: the three orders are still there. 3: the orders are gone. Option C: 1: the colleague cannot connect. 2: the orders are gone, because down removed the db container. 3: the orders are gone. Option D: 1: the colleague cannot connect. 2: the three orders are still there. 3: the orders are still there, because -v only prints more detail. Answer: option A.
