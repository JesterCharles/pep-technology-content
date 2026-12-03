# Monolith vs microservices: a database per service and the trade-offs

## Objectives

- Compare a monolith and microservices on deployment, scaling and failure isolation for a described system
- Explain the database-per-service pattern and why one service must not read another service's tables directly
- Name a cost that microservices add for a given design, such as network failures, consistency across services or operational overhead

## Teaching

A monolith is one deployable unit running in one process. Microservices are separate processes that talk over the network and deploy alone.

| Question | What it asks |
| --- | --- |
| Deploy | What ships for one change |
| Scale | What can run more copies alone |
| Fail | What stops together |

one process checkout reports api reports

Left: one process. Right: two services joined by a network call.

In the database-per-service pattern, each service keeps its data private, in its own tables, schema or server. Others reach it only through its API.

Why? A reader of `reports` tables makes them a contract `reports` can no longer change alone.

| Cost of splitting | Effect |
| --- | --- |
| Network failures | An in-process call can now time out |
| Consistency | Each database commits alone, so services can briefly disagree |
| Operational overhead | More images, deployments and logs to run |

The team: three developers ship together weekly; load is even.

## Recap

- A monolith deploys, scales and fails as one; services can do each alone.
- Each service's data stays private behind its API.
- Splitting adds failing calls, consistency work and operations.

## Cheat sheet

One restaurant kitchen serves every dish. If the fryer catches fire, the whole restaurant closes. A food court has separate stalls, so one closure leaves the others open, but customers now walk between stalls and each stall runs its own till.

Separate stalls contain a failure, and they add walking and coordination.

Where to act: Open the Shape control first.

Next step: Ask which shape gives report code a process of its own.

Where to act: Start with the row that mentions SQL.

Next step: For each row, ask who reads the data and whether they own it.

Optional time: about 3 minutes

Success criteria: For a system you know, name one part that would gain from being its own service, the deployment, scaling or failure reason why, and one new cost that split adds.

### Quick reference

Close

### Cheat sheet

| Term | Meaning |
| --- | --- |
| Monolith | One deployable unit: modules built, released and scaled together in one process |
| Microservices | Separate processes that talk over the network and are deployed on their own |
| Database per service | Each service's tables are private; other services use its API |
| Costs to weigh | Network failures, consistency across services, operational overhead |

## Static interaction alternatives

### predict

Question: the shop is one Spring Boot process that handles checkout and generates reports. A memory bug in the report code uses up the heap and the JVM process exits. What happens to checkout? Options: it keeps working because only report code had the bug; it stops too because both run in the same process; the JVM restarts the report code; nothing happens until the next deployment. Answer: checkout stops too, because one process fails as a whole.

### explore

State finder: choose a Shape (one monolith or two services) and an Event (ship a report fix, report traffic spikes or report code crashes). An outcome box says what is deployed, scaled or stopped for each pair and what that costs. Find the pair where a report crash leaves checkout running.

### explore

Review rows: mark each of four designs Fits or Breaks for database per service. 1: api runs a SQL query against the reports-db tables to show a total. 2: api calls GET /reports/42, and reports reads its own database. 3: the reports team renames a column in its own table and changes no API. 4: both services use one shared shop schema, to avoid writing an API.

### mcq

Question: three developers ship the shop together once a week, and load is even across its modules. A proposal splits it into nine services. Which review comment fits? Options: split now, because microservices always scale better; split, but let all nine share one database; keep the monolith, because a monolith cannot have outages; don't split, because nine services add costs nothing here needs.
