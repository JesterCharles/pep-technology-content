# Role-protected endpoints

## Objectives

- Restrict endpoints by path, method and role with authorizeHttpRequests in a SecurityFilterChain bean
- Predict 401 versus 403 for an unauthenticated request and an authenticated request without the required role
- Test protected endpoints with MockMvc and Spring Security's test support for an anonymous user and users with different roles

## Teaching

A `SecurityFilterChain` bean states the rules. Each rule says who gets through:

| Rule | Who gets through |
| --- | --- |
| `permitAll()` | Anyone, even a caller with no token. |
| `authenticated()` | Any signed-in caller, whatever their roles. |
| `hasRole("MANAGER")` | Callers whose authorities include `ROLE_MANAGER`. |

```
@Bean
SecurityFilterChain api(HttpSecurity http)
    throws Exception {
  http.csrf(c -> c.disable())
      .oauth2ResourceServer(o -> o.jwt(withDefaults()))
      .authorizeHttpRequests(a -> a
          .requestMatchers(HttpMethod.GET, "/reports/**")
              .permitAll()
          .requestMatchers(HttpMethod.POST, "/reports/**")
              .hasRole("MANAGER")
          .anyRequest().authenticated());
  return http.build();
}
```

The rules are read in order and the first match wins, so put specific rules first and `anyRequest()` last. `hasRole("MANAGER")` checks the authority (a permission string) `ROLE_MANAGER`; a token's `roles` claim does not become such an authority by itself. Two settings in `application.yaml` map it; without them, `hasRole` refuses every token with 403:

```
spring.security.oauth2.resourceserver.jwt:
  authorities-claim-name: roles
  authority-prefix: ROLE_
```

Each request carries its own token, so CSRF protection is off, and a missing token gets 401.

`anyRequest()` matches every request, so a rule written after it could never match. Spring checks the list when the app starts and refuses to start, rather than quietly ignore a rule.

With `MockMvc` (from Web-layer tests with MockMvc), Spring Security's test support runs a request as a chosen user. Add `spring-boot-starter-security-test`, then test each kind of caller:

```
mvc.perform(post("/reports"))
   .andExpect(status().isUnauthorized());

mvc.perform(post("/reports")
        .with(user("g").roles("GUEST")))
   .andExpect(status().isForbidden());

mvc.perform(post("/reports")
        .with(user("m").roles("MANAGER")))
   .andExpect(status().isCreated());
```

Test an anonymous caller, a caller with the wrong role and a caller with the right one. A security rule with no test can silently regress.

## Recap

- `authorizeHttpRequests` rules match in order, ending with `anyRequest`, and a rule after it stops the app from starting.
- 401 means not authenticated; 403 means authenticated but not allowed.
- Test the anonymous, wrong-role and right-role cases for every protected endpoint.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each TODO is one rule from the table, written the way the example writes it. The first matching rule wins. Which rule matches everything, and where does that put it?

Rules are matched from the top, and one rule matches every request. What can the later rules still do after that catch-all, and how does Spring Security react to rules that can never be reached?

Each TODO is one test, and the reading shows both kinds of caller. Which status means "we do not know who you are", and which means "we know you, but no"? Only the second test needs a user attached.

Quick reference Close Cheat sheet Access rules, roles and test helpers from this topic, with generic examples Command or syntaxWhat it doesExample `requestMatchers(method, "/path/**")`Selects requests by HTTP method and path`requestMatchers(HttpMethod.PUT, "/reports/**")` `permitAll()`, `authenticated()`Open to anyone, or to any signed-in caller`.requestMatchers("/health").permitAll()` `hasRole("NAME")`Checks the authority `ROLE_NAME`; do not write the prefix`hasRole("MANAGER")` `anyRequest()`Matches whatever no earlier rule matched, so it goes lastThe final rule in the list `authorities-claim-name`, `authority-prefix`Settings that map your `roles` claim to authorities; by default the `scope` claim maps to `SCOPE_*`Needed before `hasRole` sees a JWT's roles `.with(user("name").roles("ROLE"))`Runs a MockMvc request as that user`.with(user("kim").roles("GUEST"))` 401 and 403401: not authenticated. 403: authenticated, but not allowedNo token, then the wrong role The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Security reference: Servlet architecture
- Spring Security reference: Authorize HTTP requests
- Spring Security reference: Method security
- Spring Security reference: Testing with MockMvc

## Static interaction alternatives

### predict

Question: a rule says POST /workshops/** needs the role ADMIN, and everything else needs a signed-in caller. One caller sends no token and another sends a valid USER token, and both try the POST. What do they get? Options: 401 for no token and 403 for the USER token; 403 for both; 401 for both; 404 for both, so the endpoint stays hidden. Answer: 401 for no token, 403 for the USER token. 401 means not authenticated, and 403 means authenticated but not allowed.

### explore

Practice editor. Starter, SecurityConfig.java: a @Bean method SecurityFilterChain api(HttpSecurity http) that disables CSRF, enables the JWT resource server, and calls authorizeHttpRequests with three TODOs inside it (anyone may GET /workshops/**; only ADMIN may DELETE /workshops/**; everything else needs a signed-in caller), then returns http.build(). Run checks the code against the three checklist items; it does not compile or run it.

### mcq

Question: what is wrong with that order? Options: nothing, because rules are sorted by specificity; the public path becomes open, and every other path closes for everyone; /public/** needs ADMIN; startup fails, because anyRequest must be the last rule. Answer: startup fails, because anyRequest must be the last rule. Later rules could never match, so it fails fast.

### explore

Practice editor. Starter, SecurityTest.java: two JUnit tests for DELETE /workshops/1 with MockMvc. anonymousIsRejected has a TODO and a perform call whose andExpect holds a ___ placeholder. userCannotDelete has a TODO and a perform call with a ___ placeholder in .with(...) and another in andExpect. Run checks the code against the two checklist items; it does not compile or run it.
