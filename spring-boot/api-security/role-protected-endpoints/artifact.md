# Role-protected endpoints

## Objectives

- Restrict endpoints by path, method and role with authorizeHttpRequests in a SecurityFilterChain bean
- Predict 401 versus 403 for an unauthenticated request and an authenticated request without the required role
- Test protected endpoints with MockMvc and Spring Security's test support for an anonymous user and users with different roles

## Teaching

Recall 401 and 403 from Issuing and checking a JWT.

A rule says `POST /workshops/**` requires role ADMIN, and everything else needs authentication. Two calls are made: one with no token, and one with a valid USER token.

A `SecurityFilterChain` bean states the rules, in order. The first match wins, so put specific rules first, and `anyRequest` last.

```
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
  http.csrf(c -> c.disable())
      .oauth2ResourceServer(o -> o.jwt(withDefaults()))
      .authorizeHttpRequests(a -> a
      .requestMatchers(HttpMethod.GET, "/reports/**").permitAll()
      .requestMatchers(HttpMethod.POST, "/reports/**").hasRole("MANAGER")
      .anyRequest().authenticated());
  return http.build();
}
```

`hasRole("ADMIN")` checks the authority (a permission string) `ROLE_ADMIN`; a `JwtAuthenticationConverter` maps your `roles` claim to such authorities. Spring refuses to start if a rule follows `anyRequest()`. Each request carries its own token, so CSRF protection is off, and a missing token gets 401.

With `MockMvc` (from Web-layer tests with MockMvc), Spring Security test support runs a request as a chosen user. Add `spring-boot-starter-security-test`.

```
mvc.perform(post("/reports"))
   .andExpect(status().isUnauthorized());

mvc.perform(post("/reports").with(user("g").roles("GUEST")))
   .andExpect(status().isForbidden());

mvc.perform(post("/reports").with(user("m").roles("MANAGER")))
   .andExpect(status().isCreated());
```

Test each case. A security rule with no test can silently regress.

A rule list has `.anyRequest().authenticated()` first, followed by `.requestMatchers("/public/**").permitAll()`.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `authorizeHttpRequests` rules match in order, ending with `anyRequest`.
- 401 means not authenticated; 403 means authenticated but not allowed.
- Test anonymous, wrong-role and right-role cases.

## Cheat sheet

Where to act: Add one chained rule per requirement, in the order given.

Next step: The first match wins, so which rule must be last?

Printed alternative: Add three rules in order: permitAll for GET, hasRole ADMIN for DELETE, and authenticated for everything else. Starter file: `SecurityConfig.java`.

Where to act: Replace each `___`.

Next step: Which status means "we do not know who you are", and which means "we know you, but no"? Only the second test needs a user attached.

Printed alternative: Complete both tests: 401 for anonymous, and 403 for a request made as a USER role. Starter file: `SecurityTest.java`.

- `hasRole("ADMIN")` checks `ROLE_ADMIN`.
- Default JWT authorities map `scope` to `SCOPE_*`; use `JwtAuthenticationConverter` for roles.
- `.with(user("x").roles("USER"))`

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-security/reference/servlet/architecture.html
- https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html
- https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html
- https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/index.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Correct answer:** Right. 401 means not authenticated, and 403 means authenticated but not allowed.
- **B. Not this one:** A caller with no token has not been authenticated at all, so it gets 401.
- **C. Not this one:** The USER caller is authenticated. The missing permission is a 403.
- **D. Not this one:** That is not the default behavior.

### terminal

**Printed alternative:** Add three rules in order: permitAll for GET, hasRole ADMIN for DELETE, and authenticated for everything else. Starter file: `SecurityConfig.java`.

### terminal

**Printed alternative:** Complete both tests: 401 for anonymous, and 403 for a request made as a USER role. Starter file: `SecurityTest.java`.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** The order is the order you write. It is not sorted for you.
- **B. Not this one:** This configuration does not start at all.
- **C. Not this one:** No rule says that.
- **D. Correct answer:** Right. Later rules could never match, so it fails fast.
