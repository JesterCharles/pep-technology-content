# Health checks

## Objectives

- Add Spring Boot Actuator and read the aggregate status from /actuator/health, then enable component visibility with management.endpoint.health.show-components (component and detail visibility default to never; expose them only to trusted callers) and read the database health contributor's status
- Expose only the endpoints you need over HTTP and explain why other Actuator endpoints stay unexposed by default
- Explain how liveness and readiness health groups are used by a platform that restarts or routes traffic to the service

## Teaching

By default, only `health` is exposed over HTTP, because other endpoints can contain sensitive data. Add only what you use:

```
management.endpoints.web.exposure.include=health,info
```

Never expose everything with `*` on a public port. Some endpoints reveal internals or let callers change settings:

| Endpoint | What a caller can do with it |
| --- | --- |
| `env` | Read configuration details of the running app |
| `threaddump` | See what every thread in the app is doing |
| `loggers` | Read log levels, and change them |

A platform (the system that starts, restarts and routes traffic to your service) calls health URLs regularly; each call is a probe. Two probes answer different questions:

| Probe | The question it answers | If it fails | URL |
| --- | --- | --- | --- |
| Liveness | Should this process be restarted? | The platform restarts the process | `/actuator/health/liveness` |
| Readiness | Should it receive traffic? | The platform stops sending it traffic, and it can recover without a restart | `/actuator/health/readiness` |

Since Spring Boot 4.0 both are on by default, in any environment. Set `management.endpoint.health.probes.enabled=false` to turn them off.

By default, readiness checks only the state of the app itself, not the database. This setting adds the database:

```
management.endpoint.health.group.readiness.include=readinessState,db
```

When readiness goes `DOWN`, you want to know which part is down. Turn on component visibility:

```
management.endpoint.health.show-components=always
```

Now `/actuator/health` lists contributors such as `db` and `diskSpace`, each with a status, and the aggregate is `DOWN` if a contributor is down. Set `show-details` only for trusted callers, using `when-authorized`, because details can reveal database products and sizes.

A property can also be passed when you start the app, as an argument after the jar. For a billing app on port 9090:

```
java -jar billing.jar --server.port=9090
curl localhost:9090/actuator/health
```

## Recap

- `/actuator/health` shows the aggregate by default; turn on component visibility to see each contributor, such as `db`.
- Only `health` is exposed over HTTP by default, so add other endpoints deliberately and never `*` on a public port.
- Liveness decides restarts and readiness decides traffic: a database outage belongs in readiness, because a restart cannot fix it.
- Pass a property when you start an app with `--name=value` after the jar.

The Quick reference keeps this syntax handy.

## Cheat sheet

Some Actuator endpoints show configuration and can change settings, not just report health. If every endpoint is reachable on a public port, what could an outsider see or change?

A failing liveness probe makes the platform restart the process, and a failing readiness probe only takes the instance out of routing. Would a restart fix a database outage, and which probe would cause one?

Use the command line under the log. The reading shows how to pass a property when you start an app: read the health endpoint after each start.

Quick reference Close Cheat sheet Actuator starter, endpoints and properties from this topic, with generic examples Command or syntaxWhat it doesExample `spring-boot-starter-actuator`The starter that adds the Actuator endpointsA dependency in the build file `/actuator/health`The aggregate health status; the only endpoint exposed over HTTP by default`curl localhost:8080/actuator/health` `management.endpoints.web.exposure.include=ids`Chooses which endpoints are exposed over HTTP`...exposure.include=health,info` `management.endpoint.health.show-details=value`Controls whether health shows each component's details`...show-details=when-authorized` `/actuator/health/liveness` and `/readiness`The restart probe and the traffic probe, on by default in Spring Boot 4`curl localhost:8080/actuator/health/readiness` `management.endpoint.health.probes.enabled=false`Turns the liveness and readiness probes offIn `application.properties` `--property=value`Passes a property when starting the app`java -jar shop.jar --server.port=9090` The practice terminal on this page answers with canned responses; nothing runs.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Endpoints
- Spring Boot reference: Enabling production-ready features
- Spring Boot 4.0 Migration Guide

## Static interaction alternatives

### predict

Question: you add spring-boot-starter-actuator to a service with a database and call GET /actuator/health. What does the default response show? Options: only the overall status and group names, such as {"status":"UP"}, with no components; the status of every component including the database and its connection details; every Actuator endpoint listed with metrics; a 404 because nothing is exposed by default. Answer: only the overall status and group names. Component and detail visibility default to never.

### mcq

Question: a teammate sets management.endpoints.web.exposure.include=* on a public port so ops can see everything. What is the risk? Options: none, because Actuator hides every secret in all of its endpoints; it only slows the app down a little; the application will refuse to start; internals and log-level controls become reachable, so expose only what you need. Answer: the last. Endpoints such as env, threaddump and loggers can reveal internals or change log levels.

### mcq

Question: during a database outage, which setup stops traffic to an instance without restarting its process? Options: readiness includes the database and liveness does not; both include the database; liveness includes the database and readiness does not; neither includes the database. Answer: readiness includes the database and liveness does not. A failing readiness probe removes the instance from routing until the database returns, with no restart. A failing liveness probe restarts the process, which cannot fix a database outage.

### terminal

Practice terminal for app.jar on localhost:8080, with canned responses. java -jar app.jar starts it with default health settings, and curl localhost:8080/actuator/health then prints {"groups":["liveness","readiness"],"status":"UP"}. Starting it with the property management.endpoint.health.show-components=always, as an argument after the jar or with -D before -jar, and reading the endpoint again prints the same status plus a components object listing db, diskSpace, livenessState, ping, readinessState and ssl, each with status UP. A new start replaces the running app. curl with no app running prints a connection error.
