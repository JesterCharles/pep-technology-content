# A dev profile that keeps endpoints open during front-end work

## Objectives

- Define a dev-profile SecurityFilterChain that permits all requests and allows the local front-end origin with CORS, active only when the dev profile is on
- Prove that the default profile still enforces authentication by running the security tests without the dev profile
- Explain the risk of shipping an open profile and how profile activation and startup checks prevent it

## Teaching

An open profile is a risk if it reaches production. The defense has three parts:

| Part | What it does | Where it runs |
| --- | --- | --- |
| Test without `dev` | A security test under the default profile asserts that a protected endpoint answers 401 | In the build, before deployment |
| Activate deliberately | Set `SPRING_PROFILES_ACTIVE=dev` only on developer machines | On each developer machine |
| Check at startup | A bean refuses to start if `dev` is active in a production environment | At startup, in every environment |

The test for the first part looks like this:

```
@SpringBootTest @AutoConfigureMockMvc
class DefaultProfileIsProtectedTest {
  @Test void anonymousIsRejected() throws Exception {
    mvc.perform(get("/reports"))
       .andExpect(status().isUnauthorized());
  }
}
```

A teammate adds `spring.profiles.active=dev` to `application.properties` (see Configuration files and profiles) “so that nobody forgets it”.

A bean marked with `@Profile("name")` exists only while that profile is active. For example, a seeding bean can exist only under a `seeded` profile:

```
@Bean
@Profile("seeded")
DataSeeder seeder() {
  // exists only under this profile
  return new DataSeeder();
}
```

A security chain is a bean too, so the same annotation limits it to one profile. A rule that matches `anyRequest()` decides what happens to every request.

The browser also applies CORS (cross-origin resource sharing): a page may read responses from another origin (scheme, host and port) only if that server allows it. `http://localhost:5173` calling `http://localhost:8080` is a different origin, so allow exactly that origin, under the `dev` profile only.

## Recap

- `@Profile("name")` makes a bean exist only under that profile, so the open chain exists only under `dev`.
- Allow the exact local origin for CORS, not a wildcard.
- Prove the default with a test, activate `dev` only on developer machines, and add a startup check for mistakes.

The Quick reference keeps the profile and CORS terms handy.

## Cheat sheet

The mistake happens after the build, on the production server, so a check that ran earlier never saw it. Which defense is evaluated on the production machine at the moment the app is launched?

The packaged file travels to every environment, production included. If an environment sets no profile of its own, what does the file's default give it?

Work through the TODOs from the top, with the seeding example beside you. Which annotation limits a bean to one profile, which rule matches every request, and what goes in the origin list?

Quick reference Close Cheat sheet Profile, security-chain and CORS terms from this topic, with generic examples TermWhat it doesExample `@Profile("name")`The bean exists only while that profile is active`@Profile("seeded")` `@Profile("!name")`The bean exists unless that profile is active`@Profile("!seeded")` `SPRING_PROFILES_ACTIVE=name`Activates a profile from the environment`SPRING_PROFILES_ACTIVE=seeded` `anyRequest()`Matches every request that no earlier rule matched`anyRequest().authenticated()` OriginScheme, host and port together`http://localhost:3000` and `http://localhost:8080` differ 401A protected endpoint answers it when the request has no valid loginAn anonymous GET to a protected path The practice editor checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Profiles
- Spring Security reference: Authorize HttpServletRequests
- Spring Security reference: CORS

## Static interaction alternatives

### predict

Question: two security chains exist: a bean open(...) marked @Profile("dev") that permits everything, and a bean real(...) marked @Profile("!dev") that protects endpoints. The app starts with no active profile. Which chain applies? Options: open, because it is written first; real, because dev is not active; both, and the most permissive one wins; neither, so everything is open. Answer: real. A profile condition decides which beans exist, not their order, and without dev the open chain is never created.

### mcq

Question: an operator sets SPRING_PROFILES_ACTIVE=dev on the production server by mistake, after the build's tests passed. Which defense stops the open API? Options: the security test that runs without the dev profile; a startup check that refuses to start when dev is active in production; the CORS origin list, which names only the local front end; nothing is needed, because the default profile always wins over an environment variable. Answer: the startup check. The test ran in the build and never saw the production server, CORS does not decide who may call the API, and the environment variable is what activates the profile.

### mcq

Question: a teammate sets the dev profile in application.properties. What can go wrong? Options: nothing, because production always sets its own profile anyway; dev will not activate from a file; the jar's default opens any environment that sets no profile; the tests will run slower. Answer: the third. Activation belongs on developer machines, not in the packaged defaults.

### explore

Practice editor. Starter, DevSecurityConfig.java: a SecurityFilterChain bean method open(HttpSecurity) with a TODO above it to limit it to the dev profile and a TODO inside the authorizeHttpRequests rules to permit all requests, and a CorsConfigurationSource bean already marked for the dev profile, with a TODO above a placeholder origin to allow only the front end's origin. Run checks the code against the three checklist items; it does not compile or run it.
