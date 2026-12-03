# Turning off the dev profile

## Objectives

- Explain what the back end's dev profile that keeps endpoints open does, and why it must never be active outside local development
- Start the back end without the dev profile by changing its active Spring profiles, and point the front end at it with a Vite environment variable
- Verify after the switch that an unauthenticated request is now refused (401 or 403, depending on the back end's security configuration) and that the front end handles the refusal

## Teaching

The back end's dev profile keeps endpoints open so you can build the front end before login exists. It must never be active outside local development.

```
SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run   # open
mvn spring-boot:run                              # protected
```

Remove `dev` from wherever it was set: the environment, a run command, or `spring.profiles.active` in a config file. An environment variable such as `SPRING_PROFILES_ACTIVE` or a command-line value overrides what `application.properties` says, so clearing the file alone may not be enough. Then check the startup log for active profiles.

Trust evidence, not intentions. After turning off the profile, verify in two places: an unauthenticated request is refused (401 or 403, depending on the back end's security configuration; a back end that serves its own HTML sign-in page may instead redirect there), and the front end handles that refusal, with the sign-in redirect or a not-allowed message, rather than a blank screen.

As on the HTML, CSS & JS page Environment settings for the API address, the front end should not hard-code the back end's address. Vite reads environment files such as `.env.local`, and exposes variables that start with `VITE_` on `import.meta.env`:

```
VITE_SEARCH_URL=http://localhost:9200
const searchUrl = import.meta.env.VITE_SEARCH_URL;
```

Only `VITE_`-prefixed variables are exposed to your client code, so they end up in the bundle the browser downloads, so never put secrets there.

## Recap

- The dev profile keeps endpoints open for local front-end work, so it must never be active outside local development, where anyone could call the API with no credentials.
- Start the back end without it by changing its active Spring profiles, and point the front end at the address with a `VITE_` environment variable.
- Verify that an unauthenticated request is refused (401 or 403, depending on configuration), and that the front end handles the refusal.

The Quick reference keeps these forms handy.

## Cheat sheet

The line that sets the active Spring profiles.

Which value on that line turns the open profile on? Leave it out, or remove the line.

server.port=8080 # TODO: Start without the dev profile. spring.profiles.active=dev logging.level.root=INFO

The line under `.env.local`.

The variable needs the prefix that makes Vite expose it, then an equals sign, then the address.

Another hint Hint 2 of 2 for Activity 4

The `base` line in `src/api.js`.

Read the variable the way the reading shows, instead of the quoted address.

// --- .env.local --- # TODO: Set the orders address, named so Vite exposes it. ORDERS_URL= // --- src/api.js --- // TODO: Read the address from the environment, not a literal. const base = 'http://prod.example.com'; export function getOrders() { return fetch(base + '/api/orders', { credentials: 'include' }); }

Quick reference Close Cheat sheet Profile and Vite environment syntax from this topic, with generic examples Command or syntaxWhat it doesExample `SPRING_PROFILES_ACTIVE=`list `mvn spring-boot:run`Sets the active profiles for one run`SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run` `spring.profiles.active=`listSets the active profiles in a config file`spring.profiles.active=test` `VITE_`NAME`=`valueExposes a variable to browser code, from an env file`VITE_SEARCH_URL=http://localhost:9200` `import.meta.env.VITE_`NAMEReads that variable in front-end code`const url = import.meta.env.VITE_SEARCH_URL;` `curl -i` urlSends a request and shows the status line`curl -i http://localhost:8080/api/items`

## Sources

Official sources checked on 2 December 2026.

- docs.spring.io: Externalized Configuration (property sources and their order)
- docs.spring.io: Profiles (Adding Active Profiles; Profile-specific Configuration Files)
- docs.spring.io: Authorize HTTP Requests (Authorizing an Endpoint)
- vite.dev: Env Variables and Modes (Env Variables; Modes)

## Static interaction alternatives

### predict

Question: a startup log on a shared server reads: The following 1 profile is active: "dev". The dev profile permits all requests. What can someone without an account do? Options: call the API endpoints with no credentials at all; only read public pages; nothing, because a dev profile only works on localhost; nothing, because the login page still exists. Commit to one, then read Activity 2.

### terminal

Practice editor holding the back end's application.properties file with four lines: server.port=8080, a TODO comment, a spring.profiles.active line that names the dev profile, and logging.level.root=INFO. Task: change the file so the shared server starts without the dev profile, and leave the other settings as they are.

### mcq

Question: after removing the dev profile, things still work in a signed-in browser. What should you do? Options: nothing, since it works; check that the response is exactly 401 and treat any 403 as a failed switch; send a request with no credentials, confirm the refusal, then check the app handles it; look in the code for the word dev. Work it out from the reading.

### terminal

Practice editor holding two files. .env.local has an ORDERS_URL line with no value. src/api.js has a const base set to a hard-coded production address, and getOrders, which fetches base plus /api/orders with credentials included. Task: give the environment variable the local back end address http://localhost:8080 under a name Vite exposes to the browser, and make base read it from import.meta.env instead of the literal address. Keep sending credentials.
